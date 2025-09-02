// Medicine Management System
class MedicineManager {
    constructor() {
        this.medicines = [];
        this.currentEditId = null;
        this.storageKey = 'medistock_medicines';
        this.init();
    }

    init() {
        this.loadMedicines();
        this.setupEventListeners();
        this.renderMedicines();
    }

    setupEventListeners() {
        const medicineForm = document.getElementById('medicineForm');
        if (medicineForm) {
            medicineForm.addEventListener('submit', (e) => this.saveMedicine(e));
        }

        // Close modal when clicking outside
        const modal = document.getElementById('medicineModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeMedicineModal();
                }
            });
        }

        // Auto-update table when data changes
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.loadMedicines();
                this.renderMedicines();
            }
        });
    }

    loadMedicines() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            this.medicines = stored ? JSON.parse(stored) : [];
            
            // Add some sample data if empty
            if (this.medicines.length === 0) {
                this.addSampleMedicines();
            }
        } catch (error) {
            console.error('Error loading medicines:', error);
            this.medicines = [];
        }
    }

    saveMedicines() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.medicines));
        } catch (error) {
            console.error('Error saving medicines:', error);
            this.showNotification('Error saving medicine data', 'error');
        }
    }

    addSampleMedicines() {
        const sampleMedicines = [
            {
                id: this.generateId(),
                name: 'Paracetamol 500mg',
                category: 'Tablet',
                manufacturer: 'ABC Pharma',
                price: 25.50,
                quantity: 150,
                expiry: '2025-12-31',
                createdAt: new Date().toISOString()
            },
            {
                id: this.generateId(),
                name: 'Amoxicillin 250mg',
                category: 'Capsule',
                manufacturer: 'XYZ Healthcare',
                price: 45.00,
                quantity: 8,
                expiry: '2024-03-15',
                createdAt: new Date().toISOString()
            },
            {
                id: this.generateId(),
                name: 'Cough Syrup',
                category: 'Syrup',
                manufacturer: 'MediCorp',
                price: 85.75,
                quantity: 25,
                expiry: '2024-08-20',
                createdAt: new Date().toISOString()
            },
            {
                id: this.generateId(),
                name: 'Vitamin D3',
                category: 'Tablet',
                manufacturer: 'HealthPlus',
                price: 120.00,
                quantity: 3,
                expiry: '2025-06-10',
                createdAt: new Date().toISOString()
            },
            {
                id: this.generateId(),
                name: 'Eye Drops',
                category: 'Drop',
                manufacturer: 'EyeCare Ltd',
                price: 65.00,
                quantity: 45,
                expiry: '2023-12-01',
                createdAt: new Date().toISOString()
            }
        ];

        this.medicines = sampleMedicines;
        this.saveMedicines();
    }

    generateId() {
        return 'MED-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    saveMedicine(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const medicineData = {
            name: formData.get('name').trim(),
            category: formData.get('category'),
            manufacturer: formData.get('manufacturer').trim(),
            price: parseFloat(formData.get('price')),
            quantity: parseInt(formData.get('quantity')),
            expiry: formData.get('expiry')
        };

        // Validation
        if (!this.validateMedicine(medicineData)) {
            return;
        }

        if (this.currentEditId) {
            // Update existing medicine
            const index = this.medicines.findIndex(m => m.id === this.currentEditId);
            if (index !== -1) {
                this.medicines[index] = {
                    ...this.medicines[index],
                    ...medicineData,
                    updatedAt: new Date().toISOString()
                };
                this.showNotification('Medicine updated successfully!', 'success');
            }
        } else {
            // Add new medicine
            const newMedicine = {
                ...medicineData,
                id: this.generateId(),
                createdAt: new Date().toISOString()
            };
            this.medicines.push(newMedicine);
            this.showNotification('Medicine added successfully!', 'success');
        }

        this.saveMedicines();
        this.renderMedicines();
        this.closeMedicineModal();
        
        // Update dashboard stats
        if (window.dashboardManager) {
            window.dashboardManager.updateStats();
            window.dashboardManager.loadDashboardAlerts();
        }
        
        // Update stock manager if it exists
        if (window.stockManager) {
            window.stockManager.updateStockStats();
            window.stockManager.loadStockAlerts();
        }
    }

    validateMedicine(data) {
        if (!data.name) {
            this.showNotification('Medicine name is required', 'error');
            return false;
        }

        if (!data.category) {
            this.showNotification('Category is required', 'error');
            return false;
        }

        if (!data.manufacturer) {
            this.showNotification('Manufacturer is required', 'error');
            return false;
        }

        if (isNaN(data.price) || data.price <= 0) {
            this.showNotification('Valid price is required', 'error');
            return false;
        }

        if (isNaN(data.quantity) || data.quantity < 0) {
            this.showNotification('Valid quantity is required', 'error');
            return false;
        }

        if (!data.expiry) {
            this.showNotification('Expiry date is required', 'error');
            return false;
        }

        // Check if expiry date is valid and provide warnings
        const expiryDate = new Date(data.expiry);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Get date 30 days from now for near-expiry warning
        const nearExpiryDate = new Date();
        nearExpiryDate.setDate(nearExpiryDate.getDate() + 30);
        nearExpiryDate.setHours(0, 0, 0, 0);

        if (expiryDate < today) {
            const confirmExpired = confirmDialog(
                `⚠️ The expiry date ${this.formatDate(data.expiry)} is in the past. This medicine is expired. Do you want to add it anyway?`,
                () => { return true; },
                () => { return false; }
            );
            if (!confirm('The expiry date is in the past. This medicine is expired. Do you want to add it anyway?')) {
                return false;
            }
        } else if (expiryDate <= nearExpiryDate) {
            const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
            if (!confirm(`⚠️ This medicine will expire in ${daysUntilExpiry} days (${this.formatDate(data.expiry)}). Do you want to continue?`)) {
                return false;
            }
        }
        
        // Check for duplicate medicine names with same manufacturer
        const duplicateCheck = this.medicines.find(m => 
            m.id !== this.currentEditId && 
            m.name.toLowerCase().trim() === data.name.toLowerCase().trim() &&
            m.manufacturer.toLowerCase().trim() === data.manufacturer.toLowerCase().trim()
        );
        
        if (duplicateCheck) {
            this.showNotification(`Medicine "${data.name}" from "${data.manufacturer}" already exists!`, 'error');
            return false;
        }

        return true;
    }

    renderMedicines() {
        const tbody = document.getElementById('medicinesTableBody');
        if (!tbody) return;

        if (this.medicines.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="8">No medicines found</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.medicines.map(medicine => `
            <tr>
                <td><strong>${medicine.name}</strong></td>
                <td>${medicine.category}</td>
                <td>${medicine.manufacturer}</td>
                <td>₹${medicine.price.toFixed(2)}</td>
                <td>${medicine.quantity}</td>
                <td>${this.formatDate(medicine.expiry)}</td>
                <td>${this.getStatusBadge(medicine)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="medicineManager.editMedicine('${medicine.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="medicineManager.deleteMedicine('${medicine.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getStatusBadge(medicine) {
        const today = new Date();
        const expiryDate = new Date(medicine.expiry);
        
        // Check if expired
        if (expiryDate < today) {
            return '<span class="status-badge expired">Expired</span>';
        }
        
        // Check if out of stock
        if (medicine.quantity === 0) {
            return '<span class="status-badge out-of-stock">Out of Stock</span>';
        }
        
        // Check if low stock
        if (medicine.quantity < 10) {
            return '<span class="status-badge low-stock">Low Stock</span>';
        }
        
        return '<span class="status-badge available">Available</span>';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        };
        return date.toLocaleDateString('en-US', options);
    }

    editMedicine(id) {
        const medicine = this.medicines.find(m => m.id === id);
        if (!medicine) return;

        this.currentEditId = id;
        
        // Fill form with medicine data
        document.getElementById('medicineName').value = medicine.name;
        document.getElementById('medicineCategory').value = medicine.category;
        document.getElementById('medicineManufacturer').value = medicine.manufacturer;
        document.getElementById('medicinePrice').value = medicine.price;
        document.getElementById('medicineQuantity').value = medicine.quantity;
        document.getElementById('medicineExpiry').value = medicine.expiry;

        // Update modal title
        document.getElementById('medicineModalTitle').textContent = 'Edit Medicine';
        
        this.openMedicineModal();
    }

    deleteMedicine(id) {
        const medicine = this.medicines.find(m => m.id === id);
        if (!medicine) return;

        if (confirm(`Are you sure you want to delete "${medicine.name}"?`)) {
            this.medicines = this.medicines.filter(m => m.id !== id);
            this.saveMedicines();
            this.renderMedicines();
            this.showNotification('Medicine deleted successfully!', 'success');
            
            // Update dashboard stats
            if (window.dashboardManager) {
                window.dashboardManager.updateStats();
            }
        }
    }

    openMedicineModal() {
        const modal = document.getElementById('medicineModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Focus first input
            setTimeout(() => {
                document.getElementById('medicineName').focus();
            }, 300);
        }
    }

    closeMedicineModal() {
        const modal = document.getElementById('medicineModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            
            // Reset form
            this.resetMedicineForm();
        }
    }

    resetMedicineForm() {
        const form = document.getElementById('medicineForm');
        if (form) {
            form.reset();
        }
        
        this.currentEditId = null;
        document.getElementById('medicineModalTitle').textContent = 'Add Medicine';
    }

    searchMedicines() {
        this.filterMedicines();
    }

    filterMedicines() {
        const searchTerm = document.getElementById('medicineSearch').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;

        let filteredMedicines = this.medicines;

        // Apply search filter
        if (searchTerm) {
            filteredMedicines = filteredMedicines.filter(medicine => 
                medicine.name.toLowerCase().includes(searchTerm) ||
                medicine.manufacturer.toLowerCase().includes(searchTerm)
            );
        }

        // Apply category filter
        if (categoryFilter) {
            filteredMedicines = filteredMedicines.filter(medicine => 
                medicine.category === categoryFilter
            );
        }

        this.renderFilteredMedicines(filteredMedicines);
    }

    renderFilteredMedicines(medicines) {
        const tbody = document.getElementById('medicinesTableBody');
        if (!tbody) return;

        if (medicines.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="8">No medicines match your search criteria</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = medicines.map(medicine => `
            <tr>
                <td><strong>${medicine.name}</strong></td>
                <td>${medicine.category}</td>
                <td>${medicine.manufacturer}</td>
                <td>₹${medicine.price.toFixed(2)}</td>
                <td>${medicine.quantity}</td>
                <td>${this.formatDate(medicine.expiry)}</td>
                <td>${this.getStatusBadge(medicine)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="medicineManager.editMedicine('${medicine.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="medicineManager.deleteMedicine('${medicine.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getLowStockMedicines() {
        return this.medicines.filter(medicine => medicine.quantity < 10 && medicine.quantity > 0);
    }

    getExpiredMedicines() {
        const today = new Date();
        return this.medicines.filter(medicine => new Date(medicine.expiry) < today);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
                color: white;
                padding: 15px 25px;
                border-radius: 8px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                z-index: 3000;
                font-weight: 600;
                max-width: 400px;
                animation: slideInRight 0.3s ease;
            ">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}" 
                   style="margin-right: 8px;"></i>
                ${message}
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

// Global functions for HTML onclick handlers
function openMedicineModal() {
    if (window.medicineManager) {
        window.medicineManager.resetMedicineForm();
        window.medicineManager.openMedicineModal();
    }
}

function closeMedicineModal() {
    if (window.medicineManager) {
        window.medicineManager.closeMedicineModal();
    }
}

function searchMedicines() {
    if (window.medicineManager) {
        window.medicineManager.searchMedicines();
    }
}

function filterMedicines() {
    if (window.medicineManager) {
        window.medicineManager.filterMedicines();
    }
}

// Initialize medicine manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('medicinesTableBody')) {
        window.medicineManager = new MedicineManager();
    }
});

// CSS for notifications animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
