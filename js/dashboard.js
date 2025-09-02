// Dashboard Management System
class DashboardManager {
    constructor() {
        this.currentPage = 'dashboard';
        this.init();
    }

    init() {
        this.updateStats();
        this.loadDashboardAlerts();
        this.setupNavigationHighlight();
        
        // Update stats every 30 seconds
        setInterval(() => {
            this.updateStats();
            this.loadDashboardAlerts();
        }, 30000);
    }

    updateStats() {
        // Get data from localStorage
        const medicines = this.getMedicinesFromStorage();
        const customers = this.getCustomersFromStorage();
        
        // Calculate statistics
        const totalMedicines = medicines.length;
        const lowStockCount = this.getLowStockCount(medicines);
        const expiredCount = this.getExpiredCount(medicines);
        const totalCustomers = customers.length;

        // Update dashboard stat cards
        this.updateStatCard('totalMedicines', totalMedicines);
        this.updateStatCard('lowStock', lowStockCount);
        this.updateStatCard('expiredMedicines', expiredCount);
        this.updateStatCard('totalCustomers', totalCustomers);
    }

    updateStatCard(id, value) {
        const element = document.getElementById(id);
        if (element) {
            // Animate the number change
            this.animateNumber(element, parseInt(element.textContent) || 0, value);
        }
    }

    animateNumber(element, start, end) {
        const duration = 1000; // 1 second
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = Math.floor(start + (end - start) * progress);
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    getMedicinesFromStorage() {
        try {
            const stored = localStorage.getItem('medistock_medicines');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading medicines for stats:', error);
            return [];
        }
    }

    getCustomersFromStorage() {
        try {
            const stored = localStorage.getItem('medistock_customers');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading customers for stats:', error);
            return [];
        }
    }

    getLowStockCount(medicines) {
        return medicines.filter(medicine => medicine.quantity < 10 && medicine.quantity > 0).length;
    }

    getExpiredCount(medicines) {
        const today = new Date();
        return medicines.filter(medicine => new Date(medicine.expiry) < today).length;
    }

    loadDashboardAlerts() {
        const medicines = this.getMedicinesFromStorage();
        
        // Load low stock alerts
        this.loadLowStockAlerts(medicines);
        
        // Load expired medicine alerts
        this.loadExpiredAlerts(medicines);
    }

    loadLowStockAlerts(medicines) {
        const lowStockContainer = document.getElementById('lowStockList');
        if (!lowStockContainer) return;

        const lowStockMedicines = medicines.filter(medicine => 
            medicine.quantity < 10 && medicine.quantity > 0
        );

        if (lowStockMedicines.length === 0) {
            lowStockContainer.innerHTML = '<p class="no-data">No low stock items</p>';
            return;
        }

        const alertsHtml = lowStockMedicines.map(medicine => `
            <div class="alert-item low-stock">
                <div>
                    <strong>${medicine.name}</strong>
                    <br><small>${medicine.category} - ${medicine.manufacturer}</small>
                </div>
                <div>
                    <span class="status-badge low-stock">${medicine.quantity} left</span>
                </div>
            </div>
        `).join('');

        lowStockContainer.innerHTML = alertsHtml;
    }

    loadExpiredAlerts(medicines) {
        const expiredContainer = document.getElementById('expiredList');
        if (!expiredContainer) return;

        const today = new Date();
        const expiredMedicines = medicines.filter(medicine => 
            new Date(medicine.expiry) < today
        );

        if (expiredMedicines.length === 0) {
            expiredContainer.innerHTML = '<p class="no-data">No expired medicines</p>';
            return;
        }

        const alertsHtml = expiredMedicines.map(medicine => {
            const daysExpired = Math.floor((today - new Date(medicine.expiry)) / (1000 * 60 * 60 * 24));
            return `
                <div class="alert-item expired">
                    <div>
                        <strong>${medicine.name}</strong>
                        <br><small>${medicine.category} - ${medicine.manufacturer}</small>
                    </div>
                    <div>
                        <span class="status-badge expired">${daysExpired} days ago</span>
                    </div>
                </div>
            `;
        }).join('');

        expiredContainer.innerHTML = alertsHtml;
    }

    setupNavigationHighlight() {
        // Get current page from URL hash or default to dashboard
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        this.showPage(hash);
    }

    showPage(pageId) {
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => page.classList.remove('active'));

        // Show selected page
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // Update navigation
        this.updateNavigation(pageId);
        
        // Update current page
        this.currentPage = pageId;
        
        // Update URL hash
        window.location.hash = pageId;

        // Load page-specific data
        this.loadPageData(pageId);
    }

    updateNavigation(activePageId) {
        // Remove active class from all nav items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));

        // Add active class to current nav item
        const activeNavItem = document.querySelector(`a[onclick*="${activePageId}"]`)?.parentElement;
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
    }

    loadPageData(pageId) {
        switch(pageId) {
            case 'dashboard':
                this.updateStats();
                this.loadDashboardAlerts();
                break;
            case 'medicines':
                // Medicine data is loaded by MedicineManager
                break;
            case 'stock':
                this.loadStockPage();
                break;
            case 'billing':
                this.loadBillingPage();
                break;
            case 'customers':
                this.loadCustomersPage();
                break;
            case 'suppliers':
                this.loadSuppliersPage();
                break;
        }
    }

    loadStockPage() {
        if (!window.stockManager) {
            window.stockManager = new StockManager();
        }
    }

    loadBillingPage() {
        // This will be implemented when we create the billing module
        console.log('Loading billing page...');
    }

    loadCustomersPage() {
        if (!window.customerSupplierManager) {
            window.customerSupplierManager = new CustomerSupplierManager();
        }
    }

    loadSuppliersPage() {
        if (!window.customerSupplierManager) {
            window.customerSupplierManager = new CustomerSupplierManager();
        }
    }
}

// Sidebar toggle functionality
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// Global navigation function
function showPage(pageId) {
    if (window.dashboardManager) {
        window.dashboardManager.showPage(pageId);
    }
}

// Initialize dashboard manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardManager = new DashboardManager();
});

// Handle browser back/forward buttons
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    if (window.dashboardManager) {
        window.dashboardManager.showPage(hash);
    }
});

// Responsive navigation - close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.querySelector('.menu-toggle');
    
    if (window.innerWidth <= 768 && sidebar && menuToggle) {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    }
});

// Auto-close mobile sidebar when navigation item is clicked
document.addEventListener('click', (e) => {
    if (e.target.closest('.nav-item a') && window.innerWidth <= 768) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.remove('active');
        }
    }
});
