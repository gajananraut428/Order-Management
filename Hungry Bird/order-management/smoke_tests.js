// smoke_tests.js
// Node smoke tests for the Order Management API
// Usage: node smoke_tests.js

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function fetchJSON(path, opts = {}) {
  const res = await fetch(BASE + path, opts);
  const text = await res.text();
  let body = text;
  try { body = JSON.parse(text); } catch (e) {}
  return { status: res.status, body };
}

async function main() {
  console.log('Smoke tests starting — base URL:', BASE);

  // 1) GET customers (should return array)
  console.log('\n1) GET /api/customers');
  let r = await fetchJSON('/api/customers');
  console.log('Status:', r.status);
  console.log('Body sample:', Array.isArray(r.body) ? `${r.body.length} items` : r.body);

  // 2) Create a customer
  console.log('\n2) POST /api/customers (create)');
  const cust = { name: 'Smoke Test User', email: 'smoke@example.test', phone: '000-0000' };
  r = await fetchJSON('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cust) });
  console.log('Status:', r.status);
  if (r.status !== 201) { console.error('Failed to create customer:', r.body); process.exit(2); }
  const createdCustomer = r.body;
  console.log('Created customer id:', createdCustomer.id);

  // 3) Create an order for that customer
  console.log('\n3) POST /api/orders (create order with items)');
  const orderPayload = {
    customer_id: createdCustomer.id,
    discount: 1.5,
    items: [
      { product_name: 'Smoke Widget', quantity: 2, unit_price: 4.25 },
      { product_name: 'Smoke Gizmo', quantity: 1, unit_price: 2.50 }
    ]
  };
  r = await fetchJSON('/api/orders', { method: 'POST', headers: { 'Content-Type':'application/json'}, body: JSON.stringify(orderPayload) });
  console.log('Status:', r.status);
  if (r.status !== 201) { console.error('Failed to create order:', r.body); process.exit(3); }
  const createdOrder = r.body;
  console.log('Created order id:', createdOrder.id, 'items:', (createdOrder.items || []).length, 'total_after_discount:', createdOrder.total_after_discount);

  // 4) GET orders list
  console.log('\n4) GET /api/orders');
  r = await fetchJSON('/api/orders');
  console.log('Status:', r.status);
  console.log('Body sample:', Array.isArray(r.body) ? `${r.body.length} items` : r.body);

  // 5) GET single order details
  console.log('\n5) GET /api/orders/:id');
  r = await fetchJSON(`/api/orders/${createdOrder.id}`);
  console.log('Status:', r.status);
  console.log('Order details:', r.body);

  // 6) Clean up (delete order then delete customer) -- optional
  console.log('\n6) Cleanup: delete order and customer (best-effort)');
  try {
    const delOrder = await fetchJSON(`/api/orders/${createdOrder.id}`, { method: 'DELETE' });
    console.log('Delete order status:', delOrder.status);
  } catch (e) { console.warn('Delete order failed', e); }
  try {
    const delCust = await fetchJSON(`/api/customers/${createdCustomer.id}`, { method: 'DELETE' });
    console.log('Delete customer status:', delCust.status);
  } catch (e) { console.warn('Delete customer failed', e); }

  console.log('\nSmoke tests finished.');
}

main().catch(err => { console.error('Unexpected error:', err); process.exit(1); });
