// Admin Dashboard Logic

// State
let orders = [];
let customers = [];

// Data Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderDashboard();
});

function loadData() {
    const storedOrders = localStorage.getItem('tiffinOrders');
    if (storedOrders) {
        orders = JSON.parse(storedOrders);
    } else {
        // Dummy Data for Demo
        orders = [
            { id: 'ORD-9821', customer: 'Rahul Sharma', email: 'rahul@example.com', type: 'Monthly Tiffin', details: 'Veg Standard Plan', status: 'Pending', date: new Date(Date.now() - 86400000).toISOString(), amount: 120 },
            { id: 'ORD-3452', customer: 'Priya Patel', email: 'priya@example.com', type: 'Bulk Order', details: '100 Servings, Wedding', status: 'Delivered', date: new Date(Date.now() - 172800000).toISOString(), amount: 1200 },
            { id: 'ORD-1123', customer: 'Amit Singh', email: 'amit@example.com', type: 'Menu Order', details: 'Paneer Tikka Biryani x 2', status: 'Pending', date: new Date().toISOString(), amount: 28 }
        ];
        saveOrders();
    }

    // Extract Unique Customers
    processCustomers();
}

function processCustomers() {
    const customerMap = {};
    orders.forEach(order => {
        if (!customerMap[order.email]) {
            customerMap[order.email] = {
                name: order.customer,
                email: order.email,
                totalOrders: 0,
                lastActive: order.date
            };
        }
        customerMap[order.email].totalOrders += 1;
        if (new Date(order.date) > new Date(customerMap[order.email].lastActive)) {
            customerMap[order.email].lastActive = order.date;
        }
    });
    customers = Object.values(customerMap);
}

function saveOrders() {
    localStorage.setItem('tiffinOrders', JSON.stringify(orders));
    processCustomers();
    renderDashboard(); // Re-render updates
}

// Navigation
function switchTab(tabId) {
    // Hide all tabs
    document.getElementById('dashboard-tab').style.display = 'none';
    document.getElementById('orders-tab').style.display = 'none';
    document.getElementById('customers-tab').style.display = 'none';
    document.getElementById('reports-tab').style.display = 'none';

    // Show selected
    document.getElementById(`${tabId}-tab`).style.display = 'block';

    // Update Sidebar Active State
    document.querySelectorAll('.sidebar-menu a').forEach(link => link.classList.remove('active'));
    event.currentTarget.classList.add('active'); // Note: this might need adjustment if called programmatically

    // Update Title
    const titles = {
        'dashboard': 'Dashboard Overview',
        'orders': 'Order Management',
        'customers': 'Customer Directory',
        'reports': 'Sales Reports'
    };
    document.getElementById('page-title').innerText = titles[tabId];

    // Refresh specific views
    if (tabId === 'orders') renderAllOrders();
    if (tabId === 'customers') renderCustomers();
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// Rendering
function renderDashboard() {
    // Stats
    const totalOrders = orders.length;
    const revenue = orders.reduce((sum, order) => sum + (order.amount || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;

    document.getElementById('total-orders-count').innerText = totalOrders;
    document.getElementById('total-revenue').innerText = '$' + revenue.toLocaleString();
    document.getElementById('total-customers-count').innerText = customers.length;
    document.getElementById('pending-orders-count').innerText = pendingOrders;

    // Recent Orders Table
    const recentBody = document.getElementById('recent-orders-body');
    recentBody.innerHTML = orders.slice(0, 5).map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.type}</td>
            <td><span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span></td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

function renderAllOrders() {
    const tbody = document.getElementById('all-orders-body');
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>
                <div>${order.customer}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${order.email}</div>
            </td>
            <td>${order.type}</td>
            <td>${order.details}</td>
            <td><span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span></td>
            <td>
                ${order.status === 'Pending' ?
            `<button class="btn btn-primary" onclick="updateStatus('${order.id}', 'Delivered')" style="padding: 0.25rem 0.5rem; font-size: 0.7rem;">Deliver</button>
                     <button class="btn" onclick="updateStatus('${order.id}', 'Cancelled')" style="padding: 0.25rem 0.5rem; font-size: 0.7rem; background: rgba(239, 68, 68, 0.2); color: #ef4444;">Cancel</button>`
            : '-'}
            </td>
        </tr>
    `).join('');
}

function renderCustomers() {
    const tbody = document.getElementById('customers-body');
    tbody.innerHTML = customers.map(cust => `
        <tr>
            <td>${cust.name}</td>
            <td>${cust.email}</td>
            <td>${cust.totalOrders}</td>
            <td>${new Date(cust.lastActive).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// Actions
function updateStatus(id, newStatus) {
    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = newStatus;
        saveOrders();
        renderAllOrders(); // Refresh table
    }
}

function generateDummyOrder() {
    const names = ['Vikram Malhotra', 'Sneha Kapoor', 'Arjun Reddy', 'Meera Iyer'];
    const types = ['Menu Order', 'Monthly Tiffin'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const newOrder = {
        id: 'ORD-' + Math.floor(Math.random() * 10000),
        customer: randomName,
        email: randomName.toLowerCase().replace(' ', '') + '@example.com',
        type: types[Math.floor(Math.random() * types.length)],
        details: 'Simulated Order Item',
        status: 'Pending',
        date: new Date().toISOString(),
        amount: Math.floor(Math.random() * 50) + 10
    };
    orders.unshift(newOrder); // Add to top
    saveOrders();
    renderAllOrders();
    alert('Simulated Order Added!');
}

function clearAllOrders() {
    if (confirm('Are you sure you want to DELETE ALL orders? This action cannot be undone.')) {
        orders = [];
        customers = [];
        localStorage.setItem('tiffinOrders', '[]');
        renderDashboard();
        renderAllOrders();
        renderCustomers();
        alert('All orders have been successfully cleared.');
    }
}

// Reports
function setReportDate(type) {
    if (type === 'today') {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('report-date').value = today;
        generateDateReport();
    }
}

function generateDateReport() {
    const dateInput = document.getElementById('report-date').value;
    const tbody = document.getElementById('report-body');
    const countEl = document.getElementById('report-count');
    const revenueEl = document.getElementById('report-revenue');

    if (!dateInput) {
        alert('Please select a date first.');
        return;
    }

    const selectedDate = new Date(dateInput).toDateString(); // Compare by local date string part

    const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.date).toDateString();
        return orderDate === selectedDate;
    });

    // Update Stats
    countEl.innerText = filteredOrders.length;
    const totalRev = filteredOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    revenueEl.innerText = '$' + totalRev.toLocaleString();

    // Update Table
    if (filteredOrders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No orders found for ${dateInput}</td></tr>`;
    } else {
        tbody.innerHTML = filteredOrders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.details}</td>
                <td><span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span></td>
                <td>$${order.amount || 0}</td>
            </tr>
        `).join('');
    }
}

// Helpers
function getStatusBadgeClass(status) {
    if (status === 'Delivered') return 'badge-delivered';
    if (status === 'Cancelled') return 'badge-cancelled';
    return 'badge-pending';
}
