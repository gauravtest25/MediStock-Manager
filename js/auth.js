// Authentication system for MediStock Manager
class AuthSystem {
    constructor() {
        this.adminCredentials = {
            adminId: 'admin',
            password: 'admin123'
        };
        this.sessionKey = 'medistock_session';
        this.init();
    }

    init() {
        // Check if already logged in when page loads
        if (this.isLoggedIn() && window.location.pathname.includes('index.html')) {
            window.location.href = 'dashboard.html';
        }
        
        // Protect dashboard if not logged in
        if (!this.isLoggedIn() && window.location.pathname.includes('dashboard.html')) {
            window.location.href = 'index.html';
        }

        // Setup login form if on login page
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
    }

    handleLogin(event) {
        event.preventDefault();
        
        const adminId = document.getElementById('adminId').value.trim();
        const password = document.getElementById('password').value.trim();
        const errorDiv = document.getElementById('loginError');

        // Clear previous errors
        this.hideError();

        // Validate inputs
        if (!adminId || !password) {
            this.showError('Please enter both Admin ID and Password');
            return;
        }

        // Check credentials
        if (adminId === this.adminCredentials.adminId && password === this.adminCredentials.password) {
            // Create session
            const sessionData = {
                adminId: adminId,
                loginTime: new Date().toISOString(),
                isAuthenticated: true
            };
            
            localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
            
            // Show success message briefly
            this.showSuccess('Login successful! Redirecting...');
            
            // Redirect to dashboard after short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
            
        } else {
            this.showError('Invalid Admin ID or Password');
            
            // Clear form
            document.getElementById('adminId').value = '';
            document.getElementById('password').value = '';
            document.getElementById('adminId').focus();
        }
    }

    isLoggedIn() {
        try {
            const session = localStorage.getItem(this.sessionKey);
            if (!session) return false;
            
            const sessionData = JSON.parse(session);
            return sessionData && sessionData.isAuthenticated === true;
        } catch (error) {
            console.error('Error checking login status:', error);
            return false;
        }
    }

    getSessionData() {
        try {
            const session = localStorage.getItem(this.sessionKey);
            return session ? JSON.parse(session) : null;
        } catch (error) {
            console.error('Error getting session data:', error);
            return null;
        }
    }

    logout() {
        // Clear session
        localStorage.removeItem(this.sessionKey);
        
        // Show logout message
        if (document.body) {
            this.showLogoutMessage();
        }
        
        // Redirect to login page after short delay
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    showError(message) {
        const errorDiv = document.getElementById('loginError');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            
            // Auto-hide error after 5 seconds
            setTimeout(() => this.hideError(), 5000);
        }
    }

    hideError() {
        const errorDiv = document.getElementById('loginError');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }

    showSuccess(message) {
        const errorDiv = document.getElementById('loginError');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            errorDiv.style.color = '#27ae60';
            errorDiv.style.background = 'rgba(39, 174, 96, 0.1)';
            errorDiv.style.borderColor = 'rgba(39, 174, 96, 0.2)';
        }
    }

    showLogoutMessage() {
        // Create temporary logout notification
        const notification = document.createElement('div');
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 30px;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                z-index: 3000;
                text-align: center;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            ">
                <i class="fas fa-check-circle" style="color: #27ae60; font-size: 48px; margin-bottom: 15px;"></i>
                <h3 style="color: #2c3e50; margin-bottom: 10px;">Logged Out Successfully</h3>
                <p style="color: #6c757d;">Redirecting to login page...</p>
            </div>
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                z-index: 2999;
            "></div>
        `;
        document.body.appendChild(notification);
    }
}

// Password toggle functionality
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Global logout function
function logout() {
    if (window.authSystem) {
        window.authSystem.logout();
    }
}

// Initialize authentication system
window.authSystem = new AuthSystem();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthSystem;
}
