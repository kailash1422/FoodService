document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('nav-active');

            // Toggle icon
            const icon = menuToggle.querySelector('i');
            if (navLinks.classList.contains('nav-active')) {
                icon.classList.remove('ri-menu-3-line');
                icon.classList.add('ri-close-line');
            } else {
                icon.classList.remove('ri-close-line');
                icon.classList.add('ri-menu-3-line');
            }
        });
    }

    // Sticky Header
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Helper to save orders to LocalStorage
    function saveOrder(orderData) {
        const orders = JSON.parse(localStorage.getItem('tiffinOrders') || '[]');
        orders.unshift(orderData);
        localStorage.setItem('tiffinOrders', JSON.stringify(orders));
    }

    // Bulk Order Form
    const bulkForm = document.getElementById('bulkForm');
    if (bulkForm) {
        bulkForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const quantity = document.getElementById('quantity').value;
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const type = document.getElementById('event-type').value;

            if (quantity < 50) {
                alert('Please note: Minimum order quantity is 50 servings for bulk orders.');
                return;
            }

            // Simulate API call and Save
            const btn = bulkForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Sending...';
            btn.disabled = true;

            setTimeout(() => {
                const newOrder = {
                    id: 'ORD-' + Math.floor(Math.random() * 10000),
                    customer: name,
                    email: email,
                    type: 'Bulk Order',
                    details: `${quantity} Servings, ${type}`,
                    status: 'Pending',
                    date: new Date().toISOString(),
                    amount: quantity * 12 // Estimate $12 per plate
                };

                saveOrder(newOrder);

                alert('Thank you! Your bulk order request has been received. We will contact you shortly.');
                bulkForm.reset();
                btn.innerText = originalText;
                btn.disabled = false;
            }, 1000);
        });
    }

    // Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simulate API call
            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Sending...';
            btn.disabled = true;

            setTimeout(() => {
                alert('Message sent successfully! We will get back to you soon.');
                contactForm.reset();
                btn.innerText = originalText;
                btn.disabled = false;
            }, 1500);
        });
    }

    // Active Link Highlight
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a');

    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // --- NEW: Pre-fill forms with User Data if Logged In ---
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');

        if (nameInput) nameInput.value = currentUser.name;
        if (emailInput) {
            emailInput.value = currentUser.email;
            // Optional: Make it read-only to ensure order is linked to account
            // emailInput.readOnly = true; 
        }
    }
});

// Expose helper globally so Order buttons can use it
window.orderItem = function (itemName, price) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        alert('Please login to place an order.');
        window.location.href = 'login.html';
        return;
    }

    if (!confirm(`Do you want to place an order for "${itemName}" ($${price})?`)) {
        return;
    }

    const newOrder = {
        id: 'ORD-' + Math.floor(Math.random() * 10000),
        customer: currentUser.name,
        email: currentUser.email,
        type: 'Standard Order',
        details: itemName,
        status: 'Pending',
        date: new Date().toISOString(),
        amount: price
    };

    // Save logic duplicates local scope one, so we re-implement it briefly or make saveOrder global.
    // Making saveOrder global is cleaner but let's just do it here to avoid breaking too much scope.
    const orders = JSON.parse(localStorage.getItem('tiffinOrders') || '[]');
    orders.unshift(newOrder);
    localStorage.setItem('tiffinOrders', JSON.stringify(orders));

    alert('Order placed successfully! You can track it in "My Orders".');
    window.location.href = 'my-orders.html';
};

// Expose cancel order helper
window.cancelOrder = function (orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
        return;
    }

    const orders = JSON.parse(localStorage.getItem('tiffinOrders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex > -1) {
        if (orders[orderIndex].status !== 'Pending') {
            alert('This order cannot be cancelled as it is already ' + orders[orderIndex].status);
            return;
        }

        orders[orderIndex].status = 'Cancelled';
        localStorage.setItem('tiffinOrders', JSON.stringify(orders));

        alert('Order cancelled successfully.');
        // Refresh page to show updated status
        window.location.reload();
    } else {
        alert('Order not found.');
    }
};
