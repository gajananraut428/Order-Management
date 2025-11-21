const pool = require('../db');

async function updateItem(req, res, next) {
  try {
    const id = req.params.id;
    const { product_name, quantity, unit_price } = req.body;
    const total_price = (Number(quantity) * Number(unit_price)).toFixed(2);
    const [result] = await pool.query('UPDATE order_items SET product_name = ?, quantity = ?, unit_price = ?, total_price = ? WHERE id = ?', [product_name, quantity, unit_price, total_price, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found' });
    const [rows] = await pool.query('SELECT * FROM order_items WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function deleteItem(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM order_items WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { updateItem, deleteItem };
