async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

async function loadCustomers() {
  try {
    const customers = await fetchJSON('/api/customers');
    const select = document.getElementById('customerSelect');
    select.innerHTML = '<option value="">Select customer</option>';
    const list = document.getElementById('customersList');
    list.innerHTML = '';
    customers.forEach(c => {
      const opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name; select.appendChild(opt);
      const div = document.createElement('div'); div.textContent = `${c.id}. ${c.name} — ${c.email || ''} ${c.phone || ''}`; list.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

async function loadOrders() {
  try {
    const orders = await fetchJSON('/api/orders');
    const list = document.getElementById('ordersList');
    list.innerHTML = '';
    orders.forEach(o => {
      const div = document.createElement('div'); div.className = 'order';
      div.innerHTML = `<strong>Order #${o.id}</strong> (${o.status}) — Customer: ${o.customer_name || o.customer_id} — Total: $${o.total_after_discount}`;
      list.appendChild(div);
    });
  } catch (err) { console.error(err); }
}

document.getElementById('customerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = { name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone') };
  try { await fetchJSON('/api/customers', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(payload) }); e.target.reset(); await loadCustomers(); } catch (err) { alert('Error: ' + err.message); }
});

function makeItemRow() {
  const div = document.createElement('div'); div.className = 'itemRow';
  div.innerHTML = `
    <input name="product_name" placeholder="Product" required />
    <input name="quantity" type="number" min="1" value="1" required />
    <input name="unit_price" type="number" step="0.01" value="0.00" required />
    <button class="removeBtn" type="button">Remove</button>
  `;
  div.querySelector('.removeBtn').addEventListener('click', () => div.remove());
  return div;
}

document.getElementById('addItemBtn').addEventListener('click', () => {
  document.getElementById('itemsContainer').appendChild(makeItemRow());
});

document.getElementById('orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const customer_id = form.customer_id.value;
  const discount = form.discount.value || 0;
  const items = [];
  document.querySelectorAll('#itemsContainer .itemRow').forEach(row => {
    const product_name = row.querySelector('input[name="product_name"]').value;
    const quantity = row.querySelector('input[name="quantity"]').value;
    const unit_price = row.querySelector('input[name="unit_price"]').value;
    if (product_name) items.push({ product_name, quantity: Number(quantity), unit_price: Number(unit_price) });
  });
  try {
    await fetchJSON('/api/orders', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ customer_id: Number(customer_id), items, discount: Number(discount) }) });
    form.reset();
    // remove extra items
    const container = document.getElementById('itemsContainer'); container.innerHTML = ''; container.appendChild(makeItemRow());
    await loadOrders();
  } catch (err) { alert('Order error: ' + err.message); }
});

// init
loadCustomers();
loadOrders();
