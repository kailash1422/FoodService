// Auth Logic
const USERS = {
    'admin@tiffin.com': { password: 'admin123', role: 'admin', name: 'Admin User' },
    'user@tiffin.com': { password: 'user123', role: 'customer', name: 'Rahul Sharma' }
};

document.addEventListener('DOMContentLoaded', () => {
    // Handle Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('error-msg');

            const user = USERS[email];

            if (user && user.password === password) {
                // Login Success
                const userData = {
                    email: email,
                    role: user.role,
                    name: user.name,
                    token: 'mock-token-' + Date.now()
                };
                localStorage.setItem('currentUser', JSON.stringify(userData));

                // Redirect based on role
                if (user.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                // Login Failed
                errorMsg.style.display = 'block';
                errorMsg.innerText = 'Invalid email or password';
            }
        });
    }

    // Check Auth State on Protected Pages
    checkAuth();

    // Update Header UI if on Index
    updateUserUI();
});

function checkAuth() {
    const path = window.location.pathname;
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    // Admin Protection
    if (path.includes('admin.html')) {
        if (!currentUser || currentUser.role !== 'admin') {
            window.location.href = 'login.html';
        }
    }
}

function updateUserUI() {
    const navLinks = document.getElementById('navLinks');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (navLinks && currentUser) {
        // Remove existing Login/Admin links if any to prevent dupes (basic cleanup)

        // Inject Standard Links if missing (restore navigation for logged-in users on index.html)
        const links = [
            { href: 'menu.html', text: 'Menu' },
            { href: 'bulk.html', text: 'Bulk Orders' },
            { href: 'contact.html', text: 'Contact' }
        ];

        if (currentUser.role !== 'admin') {
            links.push({ href: 'my-orders.html', text: 'My Orders' });
        }

        links.forEach(link => {
            if (!navLinks.querySelector(`a[href="${link.href}"]`)) {
                const li = document.createElement('li');
                li.innerHTML = `<a href="${link.href}">${link.text}</a>`;
                navLinks.appendChild(li);
            }
        });

        // Add User Button
        const li = document.createElement('li');

        if (currentUser.role === 'admin') {
            li.innerHTML = `<a href="admin.html" style="color: var(--primary);">Dashboard</a>`;
        } else {
            li.innerHTML = `<span style="color: var(--primary);">Hi, ${currentUser.name.split(' ')[0]}</span> <a href="#" onclick="logout()" style="font-size: 0.8rem; margin-left: 0.5rem;">(Logout)</a>`;
        }
        navLinks.appendChild(li);
    } else if (navLinks) {
        // If not logged in, add Login Link
        const li = document.createElement('li');
        li.innerHTML = `<a href="login.html" class="btn btn-primary" style="padding: 0.5rem 1.2rem; border-radius: 20px; color: #0f172a;">Login</a>`;
        navLinks.appendChild(li);
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}
