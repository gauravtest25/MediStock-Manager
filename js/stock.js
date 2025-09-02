// Stock Management System
class StockManager {
    constructor() {
        this.medicinesStorageKey = 'medistock_medicines';
        this.stockHistoryStorageKey = 'medistock_stock_history';
        this.init();
    }

    init() {
        this.setupStockPage();
        this.loadStockData();
    }

    setupStockPage() {
        const stockPage = document.getElementById('stock-page');
        if (!stockPage) return;

        stockPage.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-boxes"></i> Stock Management</h1>
                <div class="stock-actions">
                    <button class="btn btn-success" onclick="openStockUpdateModal()">
                        <i class="fas fa-plus"></i> Update Stock
                    </button>
                    <button class="btn btn-secondary" onclick="exportStockReport()">
                        <i class="fas fa-download"></i> Export Report
                    </button>
                </div>
            </div>

            <div class="stock-overview">
                <div class="stock-stats">
                    <div class="stat-card low-stock-card">
                        <div class="stat-icon stock">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <div class="stat-content">
                            <h3 id="lowStockCount">0</h3>
                            <p>Low Stock Items</p>
                        </div>
                    </div>
                    
                    <div class="stat-card expired-card">
                        <div class="stat-icon expired">
                            <i class="fas fa-calendar-times"></i>
                        </div>
                        <div class="stat-content">
                            <h3 id="expiredItemsCount">0</h3>
                            <p>Expired Items</p>
                        </div>
                    </div>
                    
                    <div class="stat-card out-of-stock-card">
                        <div class="stat-icon expired">
                            <i class="fas fa-times-circle"></i>
                        </div>
                        <div class="stat-content">
                            <h3 id="outOfStockCount">0</h3>
                            <p>Out of Stock</p>
                        </div>
                    </div>
                    
                    <div class="stat-card total-value-card">
                        <div class="stat-icon customers">
                            <i class="fas fa-rupee-sign"></i>
                        </div>
                        <div class="stat-content">
                            <h3 id="totalStockValue">₹0</h3>
                            <p>Total Stock Value</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="stock-alerts">
                <div class="alert-section">
                    <h3><i class="fas fa-exclamation-triangle text-warning"></i> Stock Alerts</h3>
                    <div class="alert-tabs">
                        <button class="alert-tab active" onclick="showAlertTab('low-stock')">Low Stock</button>
                        <button class="alert-tab" onclick="showAlertTab('expired')">Expired</button>
                        <button class="alert-tab" onclick="showAlertTab('out-of-stock')">Out of Stock</button>
                    </div>
                    
                    <div id="low-stock-alerts" class="alert-content active">
                        <div id="lowStockAlertsList" class="alert-list">
                            <p class="no-data">No low stock alerts</p>
                        </div>
                    </div>
                    
                    <div id="expired-alerts" class="alert-content">
                        <div id="expiredAlertsList" class="alert-list">
                            <p class="no-data">No expired items</p>
                        </div>
                    </div>
                    
                    <div id="out-of-stock-alerts" class="alert-content">
                        <div id="outOfStockAlertsList" class="alert-list">
                            <p class="no-data">No out of stock items</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="search-filter-bar">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="stockSearch" placeholder="Search medicines..." oninput="searchStock()">
                </div>
                <div class="filter-group">
                    <select id="stockStatusFilter" onchange="filterStock()">
                        <option value="">All Status</option>
                        <option value="available">Available</option>
                        <option value="low-stock">Low Stock</option>
                        <option value="expired">Expired</option>
                        <option value="out-of-stock">Out of Stock</option>
                    </select>
                </div>
                <div class="filter-group">
                    <select id="stockCategoryFilter" onchange="filterStock()">
                        <option value="">All Categories</option>
                        <option value="Tablet">Tablet</option>
                        <option value="Capsule">Capsule</option>
                        <option value="Syrup">Syrup</option>
                        <option value="Injection">Injection</option>
                        <option value="Ointment">Ointment</option>
                        <option value="Drop">Drop</option>
                    </select>
                </div>
            </div>

            <div class="table-container">
                <table class="data-table" id="stockTable">
                    <thead>
                        <tr>
                            <th>Medicine Name</th>
                            <th>Category</th>
                            <th>Current Stock</th>
                            <th>Minimum Stock</th>
                            <th>Price</th>
                            <th>Total Value</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="stockTableBody">
                        <tr class="no-data">
                            <td colspan="9">No stock data available</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Stock Update Modal -->
            <div id="stockUpdateModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Update Stock</h3>
                        <button class="close-btn" onclick="closeStockUpdateModal()">&times;</button>
                    </div>
                    <form id="stockUpdateForm">
                        <div class="form-group">
                            <label for="stockMedicineSelect">Select Medicine *</label>
                            <select id="stockMedicineSelect" name="medicineId" required>
                                <option value="">-- Select Medicine --</option>
                            </select>
                        </div>
                        
                        <div class="current-stock-info" id="currentStockInfo" style="display: none;">
                            <div class="info-card">
                                <h4>Current Stock Information</h4>
                                <p><strong>Current Quantity:</strong> <span id="currentQuantity">0</span></p>
                                <p><strong>Price:</strong> ₹<span id="currentPrice">0</span></p>
                                <p><strong>Expiry Date:</strong> <span id="currentExpiry">N/A</span></p>
                                <p><strong>Status:</strong> <span id="currentStatus">N/A</span></p>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="stockUpdateType">Update Type *</label>
                                <select id="stockUpdateType" name="updateType" required onchange="handleStockUpdateTypeChange()">
                                    <option value="">-- Select Update Type --</option>
                                    <option value="add">Add Stock (Purchase)</option>
                                    <option value="subtract">Remove Stock (Damage/Expired)</option>
                                    <option value="set">Set Stock (Manual Count)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="stockQuantity">Quantity *</label>
                                <input type="number" id="stockQuantity" name="quantity" min="1" required>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="stockUpdateReason">Reason *</label>
                            <select id="stockUpdateReason" name="reason" required>
                                <option value="">-- Select Reason --</option>
                                <option value="purchase">New Purchase</option>
                                <option value="return">Customer Return</option>
                                <option value="damaged">Damaged Items</option>
                                <option value="expired">Expired Items</option>
                                <option value="theft">Theft/Loss</option>
                                <option value="manual">Manual Adjustment</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="stockUpdateNotes">Additional Notes</label>
                            <textarea id="stockUpdateNotes" name="notes" rows="3" placeholder="Optional notes about this stock update..."></textarea>
                        </div>
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeStockUpdateModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Stock</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Stock update form
        const stockUpdateForm = document.getElementById('stockUpdateForm');
        if (stockUpdateForm) {
            stockUpdateForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateStock();
            });
        }

        // Medicine selection change
        const medicineSelect = document.getElementById('stockMedicineSelect');
        if (medicineSelect) {
            medicineSelect.addEventListener('change', () => {
                this.showCurrentStockInfo();
            });
        }
    }

    loadStockData() {
        this.loadMedicinesDropdown();
        this.updateStockStats();
        this.loadStockAlerts();
        this.renderStockTable();
    }

    loadMedicinesDropdown() {
        const select = document.getElementById('stockMedicineSelect');
        if (!select) return;

        const medicines = this.getMedicinesFromStorage();
        select.innerHTML = '<option value="">-- Select Medicine --</option>';

        medicines.forEach(medicine => {
            const option = document.createElement('option');
            option.value = medicine.id;
            option.textContent = `${medicine.name} (${medicine.category})`;
            select.appendChild(option);
        });
    }

    showCurrentStockInfo() {
        const medicineSelect = document.getElementById('stockMedicineSelect');
        const infoContainer = document.getElementById('currentStockInfo');
        
        if (!medicineSelect || !infoContainer) return;

        const medicineId = medicineSelect.value;
        if (!medicineId) {
            infoContainer.style.display = 'none';
            return;
        }

        const medicines = this.getMedicinesFromStorage();
        const medicine = medicines.find(m => m.id === medicineId);
        
        if (!medicine) {
            infoContainer.style.display = 'none';
            return;
        }

        // Update current stock info
        document.getElementById('currentQuantity').textContent = medicine.quantity;
        document.getElementById('currentPrice').textContent = medicine.price.toFixed(2);
        document.getElementById('currentExpiry').textContent = Utils.formatDate(medicine.expiry);
        document.getElementById('currentStatus').innerHTML = this.getStatusBadge(medicine);

        infoContainer.style.display = 'block';
    }

    handleStockUpdateTypeChange() {
        const updateType = document.getElementById('stockUpdateType').value;
        const quantityInput = document.getElementById('stockQuantity');
        const reasonSelect = document.getElementById('stockUpdateReason');

        if (!quantityInput || !reasonSelect) return;

        // Clear previous selections
        reasonSelect.innerHTML = '<option value="">-- Select Reason --</option>';

        // Add appropriate reason options based on update type
        let reasonOptions = [];
        
        switch(updateType) {
            case 'add':
                reasonOptions = [
                    {value: 'purchase', text: 'New Purchase'},
                    {value: 'return', text: 'Customer Return'},
                    {value: 'manual', text: 'Manual Adjustment'},
                    {value: 'other', text: 'Other'}
                ];
                quantityInput.placeholder = 'Quantity to add';
                break;
            case 'subtract':
                reasonOptions = [
                    {value: 'damaged', text: 'Damaged Items'},
                    {value: 'expired', text: 'Expired Items'},
                    {value: 'theft', text: 'Theft/Loss'},
                    {value: 'manual', text: 'Manual Adjustment'},
                    {value: 'other', text: 'Other'}
                ];
                quantityInput.placeholder = 'Quantity to remove';
                break;
            case 'set':
                reasonOptions = [
                    {value: 'manual', text: 'Manual Stock Count'},
                    {value: 'other', text: 'Other'}
                ];
                quantityInput.placeholder = 'New total quantity';
                break;
        }

        reasonOptions.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.text;
            reasonSelect.appendChild(optionElement);
        });
    }

    updateStock() {
        const formData = new FormData(document.getElementById('stockUpdateForm'));
        const medicineId = formData.get('medicineId');
        const updateType = formData.get('updateType');
        const quantity = parseInt(formData.get('quantity'));
        const reason = formData.get('reason');
        const notes = formData.get('notes') || '';

        if (!medicineId || !updateType || !quantity || !reason) {
            Utils.showToast('Please fill in all required fields', 'error');
            return;
        }

        const medicines = this.getMedicinesFromStorage();
        const medicineIndex = medicines.findIndex(m => m.id === medicineId);
        
        if (medicineIndex === -1) {
            Utils.showToast('Medicine not found', 'error');
            return;
        }

        const medicine = medicines[medicineIndex];
        const oldQuantity = medicine.quantity;
        let newQuantity = oldQuantity;

        // Calculate new quantity based on update type
        switch(updateType) {
            case 'add':
                newQuantity = oldQuantity + quantity;
                break;
            case 'subtract':
                newQuantity = Math.max(0, oldQuantity - quantity);
                break;
            case 'set':
                newQuantity = quantity;
                break;
        }

        // Validate the new quantity
        if (newQuantity < 0) {
            Utils.showToast('Cannot have negative stock quantity', 'error');
            return;
        }

        // Update the medicine quantity
        medicines[medicineIndex].quantity = newQuantity;
        medicines[medicineIndex].updatedAt = new Date().toISOString();

        // Save updated medicines
        try {
            localStorage.setItem(this.medicinesStorageKey, JSON.stringify(medicines));
        } catch (error) {
            console.error('Error saving medicines:', error);
            Utils.showToast('Error updating stock', 'error');
            return;
        }

        // Record stock history
        this.recordStockHistory(medicine, {
            updateType,
            oldQuantity,
            newQuantity,
            quantityChanged: newQuantity - oldQuantity,
            reason,
            notes,
            timestamp: new Date().toISOString()
        });

        // Refresh UI
        this.loadStockData();
        this.closeStockUpdateModal();

        // Update dashboard stats
        if (window.dashboardManager) {
            window.dashboardManager.updateStats();
        }

        Utils.showToast(`Stock updated successfully! ${medicine.name}: ${oldQuantity} → ${newQuantity}`, 'success');
    }

    recordStockHistory(medicine, updateInfo) {
        try {
            const stored = localStorage.getItem(this.stockHistoryStorageKey);
            let history = stored ? JSON.parse(stored) : [];

            const historyEntry = {
                id: Utils.generateId('STOCK'),
                medicineId: medicine.id,
                medicineName: medicine.name,
                category: medicine.category,
                manufacturer: medicine.manufacturer,
                ...updateInfo
            };

            history.unshift(historyEntry); // Add to beginning

            // Keep only last 1000 entries to avoid localStorage limits
            if (history.length > 1000) {
                history = history.slice(0, 1000);
            }

            localStorage.setItem(this.stockHistoryStorageKey, JSON.stringify(history));
        } catch (error) {
            console.error('Error recording stock history:', error);
        }
    }

    getMedicinesFromStorage() {
        try {
            const stored = localStorage.getItem(this.medicinesStorageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading medicines:', error);
            return [];
        }
    }

    updateStockStats() {
        const medicines = this.getMedicinesFromStorage();
        
        const lowStock = medicines.filter(m => m.quantity > 0 && m.quantity < 10).length;
        const expired = medicines.filter(m => new Date(m.expiry) < new Date()).length;
        const outOfStock = medicines.filter(m => m.quantity === 0).length;
        const totalValue = medicines.reduce((sum, m) => sum + (m.quantity * m.price), 0);

        // Update stat cards
        this.updateStatElement('lowStockCount', lowStock);
        this.updateStatElement('expiredItemsCount', expired);
        this.updateStatElement('outOfStockCount', outOfStock);
        this.updateStatElement('totalStockValue', `₹${totalValue.toLocaleString()}`);
    }

    updateStatElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    loadStockAlerts() {
        const medicines = this.getMedicinesFromStorage();
        const today = new Date();

        // Low stock alerts
        const lowStockItems = medicines.filter(m => m.quantity > 0 && m.quantity < 10);
        this.renderAlertList('lowStockAlertsList', lowStockItems, 'low-stock');

        // Expired items
        const expiredItems = medicines.filter(m => new Date(m.expiry) < today);
        this.renderAlertList('expiredAlertsList', expiredItems, 'expired');

        // Out of stock items
        const outOfStockItems = medicines.filter(m => m.quantity === 0);
        this.renderAlertList('outOfStockAlertsList', outOfStockItems, 'out-of-stock');
    }

    renderAlertList(containerId, items, alertType) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (items.length === 0) {
            container.innerHTML = `<p class="no-data">No ${alertType.replace('-', ' ')} items</p>`;
            return;
        }

        const alertsHtml = items.map(item => `
            <div class="alert-item ${alertType}">
                <div class="alert-info">
                    <strong>${item.name}</strong>
                    <br><small>${item.category} - ${item.manufacturer}</small>
                    ${alertType === 'expired' ? `<br><small>Expired: ${Utils.formatDate(item.expiry)}</small>` : ''}
                </div>
                <div class="alert-status">
                    <span class="status-badge ${this.getStatusClass(item)}">
                        ${alertType === 'low-stock' ? `${item.quantity} left` : 
                          alertType === 'expired' ? 'Expired' : 
                          'Out of Stock'}
                    </span>
                    <button class="btn btn-sm btn-primary" onclick="updateStockForMedicine('${item.id}')" title="Update Stock">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertsHtml;
    }

    renderStockTable() {
        const tbody = document.getElementById('stockTableBody');
        if (!tbody) return;

        const medicines = this.getMedicinesFromStorage();

        if (medicines.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="9">No stock data available</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = medicines.map(medicine => `
            <tr>
                <td><strong>${medicine.name}</strong></td>
                <td>${medicine.category}</td>
                <td class="${medicine.quantity <= 0 ? 'text-danger' : medicine.quantity < 10 ? 'text-warning' : ''}">${medicine.quantity}</td>
                <td>10</td>
                <td>₹${medicine.price.toFixed(2)}</td>
                <td>₹${(medicine.quantity * medicine.price).toFixed(2)}</td>
                <td>${Utils.formatDate(medicine.expiry)}</td>
                <td>${this.getStatusBadge(medicine)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="updateStockForMedicine('${medicine.id}')" title="Update Stock">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn info" onclick="showStockHistory('${medicine.id}')" title="Stock History">
                            <i class="fas fa-history"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getStatusBadge(medicine) {
        const today = new Date();
        const expiryDate = new Date(medicine.expiry);
        
        if (expiryDate < today) {
            return '<span class="status-badge expired">Expired</span>';
        }
        
        if (medicine.quantity === 0) {
            return '<span class="status-badge out-of-stock">Out of Stock</span>';
        }
        
        if (medicine.quantity < 10) {
            return '<span class="status-badge low-stock">Low Stock</span>';
        }
        
        return '<span class="status-badge available">Available</span>';
    }

    getStatusClass(medicine) {
        const today = new Date();
        const expiryDate = new Date(medicine.expiry);
        
        if (expiryDate < today) return 'expired';
        if (medicine.quantity === 0) return 'out-of-stock';
        if (medicine.quantity < 10) return 'low-stock';
        return 'available';
    }

    searchStock() {
        this.filterStock();
    }

    filterStock() {
        const searchTerm = document.getElementById('stockSearch').value.toLowerCase();
        const statusFilter = document.getElementById('stockStatusFilter').value;
        const categoryFilter = document.getElementById('stockCategoryFilter').value;

        let medicines = this.getMedicinesFromStorage();

        // Apply search filter
        if (searchTerm) {
            medicines = medicines.filter(medicine => 
                medicine.name.toLowerCase().includes(searchTerm) ||
                medicine.manufacturer.toLowerCase().includes(searchTerm)
            );
        }

        // Apply status filter
        if (statusFilter) {
            const today = new Date();
            medicines = medicines.filter(medicine => {
                const status = this.getStatusClass(medicine);
                return status === statusFilter;
            });
        }

        // Apply category filter
        if (categoryFilter) {
            medicines = medicines.filter(medicine => 
                medicine.category === categoryFilter
            );
        }

        this.renderFilteredStockTable(medicines);
    }

    renderFilteredStockTable(medicines) {
        const tbody = document.getElementById('stockTableBody');
        if (!tbody) return;

        if (medicines.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="9">No medicines match your criteria</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = medicines.map(medicine => `
            <tr>
                <td><strong>${medicine.name}</strong></td>
                <td>${medicine.category}</td>
                <td class="${medicine.quantity <= 0 ? 'text-danger' : medicine.quantity < 10 ? 'text-warning' : ''}">${medicine.quantity}</td>
                <td>10</td>
                <td>₹${medicine.price.toFixed(2)}</td>
                <td>₹${(medicine.quantity * medicine.price).toFixed(2)}</td>
                <td>${Utils.formatDate(medicine.expiry)}</td>
                <td>${this.getStatusBadge(medicine)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="updateStockForMedicine('${medicine.id}')" title="Update Stock">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn info" onclick="showStockHistory('${medicine.id}')" title="Stock History">
                            <i class="fas fa-history"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    openStockUpdateModal() {
        const modal = document.getElementById('stockUpdateModal');
        if (modal) {
            document.getElementById('stockUpdateForm').reset();
            document.getElementById('currentStockInfo').style.display = 'none';
            modal.classList.add('active');
        }
    }

    closeStockUpdateModal() {
        const modal = document.getElementById('stockUpdateModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    updateStockForMedicine(medicineId) {
        this.openStockUpdateModal();
        
        // Pre-select the medicine
        const medicineSelect = document.getElementById('stockMedicineSelect');
        if (medicineSelect) {
            medicineSelect.value = medicineId;
            this.showCurrentStockInfo();
        }
    }

    showAlertTab(tabName) {
        // Remove active class from all tabs and contents
        document.querySelectorAll('.alert-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.alert-content').forEach(content => content.classList.remove('active'));

        // Add active class to selected tab and content
        event.target.classList.add('active');
        document.getElementById(`${tabName}-alerts`).classList.add('active');
    }

    exportStockReport() {
        const medicines = this.getMedicinesFromStorage();
        
        if (medicines.length === 0) {
            Utils.showToast('No stock data to export', 'warning');
            return;
        }

        // Prepare CSV data
        const headers = ['Medicine Name', 'Category', 'Manufacturer', 'Current Stock', 'Price', 'Total Value', 'Expiry Date', 'Status'];
        const csvData = [headers];

        medicines.forEach(medicine => {
            const status = this.getStatusClass(medicine);
            csvData.push([
                medicine.name,
                medicine.category,
                medicine.manufacturer,
                medicine.quantity,
                medicine.price.toFixed(2),
                (medicine.quantity * medicine.price).toFixed(2),
                Utils.formatDate(medicine.expiry),
                status.replace('-', ' ').toUpperCase()
            ]);
        });

        // Convert to CSV string
        const csvString = csvData.map(row => 
            row.map(cell => `"${cell}"`).join(',')
        ).join('\\n');

        // Download CSV file
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `stock_report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        Utils.showToast('Stock report exported successfully!', 'success');
    }
}

// Global functions for HTML onclick handlers
function openStockUpdateModal() {
    if (window.stockManager) {
        window.stockManager.openStockUpdateModal();
    }
}

function closeStockUpdateModal() {
    if (window.stockManager) {
        window.stockManager.closeStockUpdateModal();
    }
}

function updateStockForMedicine(medicineId) {
    if (window.stockManager) {
        window.stockManager.updateStockForMedicine(medicineId);
    }
}

function handleStockUpdateTypeChange() {
    if (window.stockManager) {
        window.stockManager.handleStockUpdateTypeChange();
    }
}

function searchStock() {
    if (window.stockManager) {
        window.stockManager.searchStock();
    }
}

function filterStock() {
    if (window.stockManager) {
        window.stockManager.filterStock();
    }
}

function showAlertTab(tabName) {
    if (window.stockManager) {
        window.stockManager.showAlertTab(tabName);
    }
}

function exportStockReport() {
    if (window.stockManager) {
        window.stockManager.exportStockReport();
    }
}

function showStockHistory(medicineId) {
    Utils.showToast('Stock history feature coming soon!', 'info');
}
