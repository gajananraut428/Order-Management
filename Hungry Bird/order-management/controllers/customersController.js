const pool = require('../db');

async function getAllCustomers(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM customers ORDER BY id DESC');
    res.json(rows);
  } catch (err) { next(err); }
}

async function getCustomer(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function createCustomer(req, res, next) {
  try {
    const { name, email, phone } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    const [result] = await pool.query('INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)', [name, email || null, phone || null]);
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function updateCustomer(req, res, next) {
  try {
    const { name, email, phone } = req.body;
    const [result] = await pool.query('UPDATE customers SET name = ?, email = ?, phone = ? WHERE id = ?', [name, email, phone, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Customer not found' });
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function deleteCustomer(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { getAllCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer };
