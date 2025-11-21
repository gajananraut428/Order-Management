const pool = require('../db');

async function getAllOrders(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT o.*, c.name as customer_name, c.email as customer_email FROM orders o
       JOIN customers c ON o.customer_id = c.id
       ORDER BY o.id DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function getOrder(req, res, next) {
  try {
    const orderId = req.params.id;
    const [[orderRows]] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (!orderRows) return res.status(404).json({ error: 'Order not found' });
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    res.json({ ...orderRows, items });
  } catch (err) { next(err); }
}

// Create order with items inside a transaction
async function createOrder(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { customer_id, items, discount } = req.body;
    if (!customer_id) return res.status(400).json({ error: 'customer_id is required' });
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'items are required' });

    await connection.beginTransaction();

    // compute totals
    let totalBefore = 0;
    for (const it of items) {
      if (!it.product_name || !it.quantity || !it.unit_price) {
        await connection.rollback();
        return res.status(400).json({ error: 'Each item needs product_name, quantity and unit_price' });
      }
      totalBefore += Number(it.quantity) * Number(it.unit_price);
    }
    const discountAmount = Number(discount || 0);
    const totalAfter = Math.max(0, totalBefore - discountAmount);

    const [orderResult] = await connection.query(
      'INSERT INTO orders (customer_id, status, discount, total_before_discount, total_after_discount) VALUES (?, ?, ?, ?, ?)',
      [customer_id, 'pending', discountAmount.toFixed(2), totalBefore.toFixed(2), totalAfter.toFixed(2)]
    );
    const orderId = orderResult.insertId;

    const itemPromises = items.map(it => {
      const qty = Number(it.quantity);
      const unit = Number(it.unit_price);
      const tprice = (qty * unit).toFixed(2);
      return connection.query(
        'INSERT INTO order_items (order_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
        [orderId, it.product_name, qty, unit.toFixed(2), tprice]
      );
    });

    await Promise.all(itemPromises);

    await connection.commit();

    const [[createdOrder]] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    const [createdItems] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    res.status(201).json({ ...createdOrder, items: createdItems });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

async function updateOrder(req, res, next) {
  try {
    const id = req.params.id;
    const { status, discount } = req.body;
    // Only allow updating status and discount for simplicity
    const [existing] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Order not found' });

    const newDiscount = typeof discount !== 'undefined' ? Number(discount) : existing[0].discount;
    // recompute total_after_discount if discount changed
    const totalBefore = Number(existing[0].total_before_discount);
    const totalAfter = Math.max(0, totalBefore - newDiscount);

    const [result] = await pool.query('UPDATE orders SET status = ?, discount = ?, total_after_discount = ? WHERE id = ?', [status || existing[0].status, newDiscount.toFixed(2), totalAfter.toFixed(2), id]);
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function deleteOrder(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getAllOrders, getOrder, createOrder, updateOrder, deleteOrder };
