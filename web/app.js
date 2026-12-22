let menuData = [];
let ordersData = [];
let cart = [];

const ROLE_PERMISSIONS = {
    Manager: { tabs: ['pos', 'kitchen', 'billing', 'menu'], canDeleteMenu: true, canAddMenu: true, canPay: true, canOrder: true, canKitchen: true },
    Waiter: { tabs: ['pos', 'kitchen', 'billing'], canDeleteMenu: false, canAddMenu: false, canPay: true, canOrder: true, canKitchen: false },
    Chef: { tabs: ['kitchen'], canDeleteMenu: false, canAddMenu: false, canPay: false, canOrder: false, canKitchen: true }
};

function getCurrentUser() {
    const raw = localStorage.getItem('dineease_user');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
}

function getPermissions() {
    const user = getCurrentUser();
    const role = user ? user.role : 'Manager';
    return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Manager;
}

function login() {
    const name = document.getElementById('staff-name').value.trim() || 'Staff';
    const role = document.getElementById('staff-role').value;
    localStorage.setItem('dineease_user', JSON.stringify({ name, role }));
    renderSession();
    refreshAll();
}

function logout() {
    localStorage.removeItem('dineease_user');
    cart = [];
    closeReceipt();
    renderCart();
    renderSession();
    refreshAll();
}

function switchTab(tabName) {
    const perms = getPermissions();
    if (!perms.tabs.includes(tabName)) return;
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelector(`.tab[data-tab="${tabName}"]`)?.classList.add('active');
    document.getElementById(`tab-${tabName}`)?.classList.add('active');
}

function applyRolePermissions() {
    const perms = getPermissions();

    document.querySelectorAll('.tab').forEach(btn => {
        const allowed = perms.tabs.includes(btn.dataset.tab);
        btn.classList.toggle('hidden', !allowed);
    });

    const activeTab = document.querySelector('.tab.active');
    if (!activeTab || activeTab.classList.contains('hidden')) {
        const fallbackTab = perms.tabs[0] || 'pos';
        switchTab(fallbackTab);
    }

    const orderBtn = document.querySelector('#tab-pos button.primary.full');
    if (orderBtn) orderBtn.disabled = !perms.canOrder;

    const addMenuBtn = document.querySelector('#tab-menu button.primary');
    if (addMenuBtn) addMenuBtn.disabled = !perms.canAddMenu;
}

function renderSession() {
    const u = getCurrentUser();
    const authBar = document.getElementById('auth-bar');
    const sessBar = document.getElementById('session-bar');
    if (u) {
        authBar.classList.add('hidden');
        sessBar.classList.remove('hidden');
        document.getElementById('session-label').textContent = `${u.name} (${u.role})`;
    } else {
        authBar.classList.remove('hidden');
        sessBar.classList.add('hidden');
    }
    applyRolePermissions();
}

document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

async function refreshAll() {
    const [mRes, oRes, rRes] = await Promise.all([
        fetch('/api/menu'),
        fetch('/api/orders'),
        fetch('/api/reports')
    ]);
    menuData = await mRes.json();
    ordersData = await oRes.json();
    const rep = await rRes.json();

    document.getElementById('kpi-rev').textContent = `Rs. ${Math.round(rep.revenue)}`;
    document.getElementById('kpi-orders').textContent = rep.totalOrders;
    document.getElementById('kpi-avg').textContent = `Rs. ${Math.round(rep.avgTicket)}`;
    document.getElementById('kpi-top').textContent = rep.topQty > 0 ? `${rep.topItem} (${rep.topQty})` : 'None';

    renderMenu();
    renderMenuManage();
    renderCart();
    renderKitchen();
    renderBilling();
    applyRolePermissions();
}

function renderMenu() {
    const q = (document.getElementById('menu-search').value || '').toLowerCase();
    const grid = document.getElementById('menu-grid');
    const filtered = menuData.filter(m => m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q));
    grid.innerHTML = filtered.map(m => `
        <div class="menu-tile">
            <div>
                <div class="cat">${m.category}</div>
                <strong>${m.name}</strong><br>
                <span>Rs. ${m.price}</span>
            </div>
            <button class="primary" onclick="addToCart(${m.id})">+ Add</button>
        </div>
    `).join('');
}

function addToCart(itemId) {
    const item = menuData.find(m => m.id === itemId);
    if (!item) return;
    const found = cart.find(c => c.itemId === itemId);
    if (found) found.qty++;
    else cart.push({ itemId: item.id, name: item.name, unitPrice: item.price, qty: 1 });
    renderCart();
}

function changeQty(itemId, delta) {
    const c = cart.find(x => x.itemId === itemId);
    if (!c) return;
    c.qty += delta;
    if (c.qty <= 0) cart = cart.filter(x => x.itemId !== itemId);
    renderCart();
}

function renderCart() {
    const el = document.getElementById('cart-list');
    const totEl = document.getElementById('cart-totals');
    if (!cart.length) {
        el.innerHTML = '<p>Cart is empty.</p>';
        totEl.innerHTML = '';
        return;
    }
    el.innerHTML = cart.map(c => `
        <div class="list-row">
            <div><strong>${c.name}</strong><br><small>Rs. ${c.unitPrice} each</small></div>
            <div>
                <button onclick="changeQty(${c.itemId}, -1)">-</button>
                <span style="margin:0 8px;">${c.qty}</span>
                <button onclick="changeQty(${c.itemId}, 1)">+</button>
            </div>
        </div>
    `).join('');

    const sub = cart.reduce((s, c) => s + c.qty * c.unitPrice, 0);
    const discPct = Math.min(50, Math.max(0, Number(document.getElementById('discount-pct').value || 0)));
    const disc = sub * discPct / 100;
    const tax = (sub - disc) * 0.15;
    totEl.innerHTML = `
        <div>Subtotal: Rs. ${sub.toFixed(0)}</div>
        <div>Discount (${discPct}%): -Rs. ${disc.toFixed(0)}</div>
        <div>GST (15%): Rs. ${tax.toFixed(0)}</div>
        <strong>Total: Rs. ${(sub - disc + tax).toFixed(0)}</strong>
    `;
}

async function submitOrder() {
    const perms = getPermissions();
    if (!perms.canOrder) return alert('Is role ko order place karne ki permission nahi hai.');
    if (!cart.length) return alert('Pehle cart mein item add karein.');

    const payload = {
        tableNo: Number(document.getElementById('table-no').value || 1),
        orderType: document.getElementById('order-type').value,
        discountPct: Number(document.getElementById('discount-pct').value || 0),
        items: cart.map(c => ({ itemId: c.itemId, qty: c.qty }))
    };
    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) return alert('Order create nahi ho saka.');
    cart = [];
    await refreshAll();
}

async function setStatus(id, status) {
    const perms = getPermissions();
    if (!perms.canKitchen) return alert('Sirf Manager ya Chef kitchen status update kar sakte hain.');
    await fetch(`/api/kitchen/status?id=${id}&status=${encodeURIComponent(status)}`, { method: 'POST' });
    await refreshAll();
}

function renderKitchen() {
    const el = document.getElementById('kitchen-list');
    const perms = getPermissions();
    const active = ordersData.filter(o => o.status !== 'Cancelled');
    if (!active.length) return el.innerHTML = '<p>No active orders.</p>';
    el.innerHTML = active.map(o => `
        <div class="list-row">
            <div>
                <strong>Order #${o.id}</strong> · Table ${o.tableNo} (${o.orderType})
                <span class="badge">${o.status}</span><br>
                <small>${o.items.map(i => `${i.name} x${i.qty}`).join(', ')}</small>
            </div>
            <div>
                <button class="warn" ${!perms.canKitchen ? 'disabled' : ''} onclick="setStatus(${o.id}, 'Cooking')">Cooking</button>
                <button class="ok" ${!perms.canKitchen ? 'disabled' : ''} onclick="setStatus(${o.id}, 'Ready')">Ready</button>
                <button class="primary" ${!perms.canKitchen ? 'disabled' : ''} onclick="setStatus(${o.id}, 'Served')">Served</button>
                <button class="danger" ${!perms.canKitchen ? 'disabled' : ''} onclick="setStatus(${o.id}, 'Cancelled')">Cancel</button>
            </div>
        </div>
    `).join('');
}

async function payOrder(id) {
    const perms = getPermissions();
    if (!perms.canPay) return alert('Is role ko payment mark karne ki permission nahi hai.');
    await fetch(`/api/billing/pay?id=${id}`, { method: 'POST' });
    await refreshAll();
}

function openReceipt(id) {
    const o = ordersData.find(x => x.id === id);
    if (!o) return;
    document.getElementById('receipt-content').innerHTML = `
        <h3 style="margin-top:0;">DineEase Receipt #${o.id}</h3>
        <small>Table ${o.tableNo} · ${o.orderType} · ${o.paid ? 'PAID' : 'UNPAID'}</small>
        <hr>
        ${o.items.map(i => `<div class="list-row"><span>${i.name} x${i.qty}</span><span>Rs. ${i.qty * i.unitPrice}</span></div>`).join('')}
        <hr>
        <div>Subtotal: Rs. ${o.subtotal}</div>
        <div>Discount: -Rs. ${Math.round(o.discount)}</div>
        <div>GST (15%): Rs. ${Math.round(o.tax)}</div>
        <h4 style="margin:8px 0 14px;">Grand Total: Rs. ${Math.round(o.grandTotal)}</h4>
        <div class="no-print" style="display:flex;gap:8px;">
            <button class="primary" onclick="window.print()">Print</button>
            <button class="secondary" onclick="closeReceipt()">Close</button>
        </div>
    `;
    document.getElementById('receipt-modal').classList.remove('hidden');
}

function closeReceipt() {
    document.getElementById('receipt-modal').classList.add('hidden');
}

function renderBilling() {
    const el = document.getElementById('billing-list');
    const perms = getPermissions();
    const bills = ordersData.filter(o => o.status !== 'Cancelled');
    if (!bills.length) return el.innerHTML = '<p>No invoices yet.</p>';
    el.innerHTML = bills.map(o => `
        <div class="list-row">
            <div>
                <strong>Invoice #${o.id}</strong> · Table ${o.tableNo}
                <span class="badge ${o.paid ? 'paid' : 'unpaid'}">${o.paid ? 'PAID' : 'UNPAID'}</span><br>
                <small>Total: Rs. ${Math.round(o.grandTotal)} (GST incl.)</small>
            </div>
            <div>
                ${!o.paid && perms.canPay ? `<button class="ok" onclick="payOrder(${o.id})">Mark Paid</button>` : ''}
                <button class="primary" onclick="openReceipt(${o.id})">Receipt</button>
            </div>
        </div>
    `).join('');
}

async function addMenuItem() {
    const perms = getPermissions();
    if (!perms.canAddMenu) return alert('Sirf Manager menu item add kar sakta hai.');
    const name = document.getElementById('new-name').value.trim();
    const category = document.getElementById('new-cat').value.trim() || 'General';
    const price = Number(document.getElementById('new-price').value || 0);
    if (!name || price <= 0) return alert('Valid name aur price dein.');
    await fetch(`/api/menu?name=${encodeURIComponent(name)}&category=${encodeURIComponent(category)}&price=${price}`, { method: 'POST' });
    document.getElementById('new-name').value = '';
    document.getElementById('new-price').value = '';
    await refreshAll();
}

async function deleteMenuItem(id) {
    const perms = getPermissions();
    if (!perms.canDeleteMenu) return alert('Sirf Manager menu item delete kar sakta hai.');
    await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    await refreshAll();
}

function renderMenuManage() {
    const el = document.getElementById('menu-manage-list');
    const perms = getPermissions();
    el.innerHTML = menuData.map(m => `
        <div class="list-row">
            <div><strong>${m.name}</strong> <small>(${m.category}) · Rs. ${m.price}</small></div>
            ${perms.canDeleteMenu ? `<button class="danger" onclick="deleteMenuItem(${m.id})">Delete</button>` : ''}
        </div>
    `).join('');
}

document.getElementById('discount-pct').addEventListener('input', renderCart);
renderSession();
refreshAll();