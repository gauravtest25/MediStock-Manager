// Customer and Supplier Management System
class CustomerSupplierManager {
    constructor() {
        this.customerStorageKey = 'medistock_customers';
        this.supplierStorageKey = 'medistock_suppliers';
        this.init();
    }

    init() {
        this.setupCustomersPage();
        this.setupSuppliersPage();
    }

    setupCustomersPage() {
        const customersPage = document.getElementById('customers-page');
        if (!customersPage) return;

        customersPage.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-users"></i> Customer Management</h1>
                <button class="btn btn-primary" onclick="openCustomerMgmtModal()">
                    <i class="fas fa-user-plus"></i> Add Customer
                </button>
            </div>

            <div class="search-filter-bar">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="customerMgmtSearch" placeholder="Search customers..." oninput="searchCustomersMgmt()">
                </div>
            </div>

            <div class="table-container">
                <table class="data-table" id="customersTable">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Address</th>
                            <th>Total Purchases</th>
                            <th>Last Purchase</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="customersTableBody">
                        <tr class="no-data">
                            <td colspan="6">No customers found</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Customer Management Modal -->
            <div id="customerMgmtModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="customerMgmtModalTitle">Add Customer</h3>
                        <button class="close-btn" onclick="closeCustomerMgmtModal()">&times;</button>
                    </div>
                    <form id="customerMgmtForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="customerMgmtName">Name *</label>
                                <input type="text" id="customerMgmtName" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="customerMgmtPhone">Phone *</label>
                                <input type="text" id="customerMgmtPhone" name="phone" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="customerMgmtAddress">Address</label>
                            <textarea id="customerMgmtAddress" name="address" rows="3"></textarea>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeCustomerMgmtModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save Customer</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.loadCustomers();
        this.setupCustomerEventListeners();
    }

    setupSuppliersPage() {
        const suppliersPage = document.getElementById('suppliers-page');
        if (!suppliersPage) return;

        suppliersPage.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-truck"></i> Supplier Management</h1>
                <button class="btn btn-primary" onclick="openSupplierMgmtModal()">
                    <i class="fas fa-plus"></i> Add Supplier
                </button>
            </div>

            <div class="search-filter-bar">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="supplierMgmtSearch" placeholder="Search suppliers..." oninput="searchSuppliersMgmt()">
                </div>
            </div>

            <div class="table-container">
                <table class="data-table" id="suppliersTable">
                    <thead>
                        <tr>
                            <th>Company Name</th>
                            <th>Contact Person</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="suppliersTableBody">
                        <tr class="no-data">
                            <td colspan="7">No suppliers found</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Supplier Management Modal -->
            <div id="supplierMgmtModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="supplierMgmtModalTitle">Add Supplier</h3>
                        <button class="close-btn" onclick="closeSupplierMgmtModal()">&times;</button>
                    </div>
                    <form id="supplierMgmtForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="supplierCompanyName">Company Name *</label>
                                <input type="text" id="supplierCompanyName" name="companyName" required>
                            </div>
                            <div class="form-group">
                                <label for="supplierContactPerson">Contact Person</label>
                                <input type="text" id="supplierContactPerson" name="contactPerson">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="supplierPhone">Phone *</label>
                                <input type="text" id="supplierPhone" name="phone" required>
                            </div>
                            <div class="form-group">
                                <label for="supplierEmail">Email</label>
                                <input type="email" id="supplierEmail" name="email">
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="supplierAddress">Address</label>
                            <textarea id="supplierAddress" name="address" rows="3"></textarea>
                        </div>
                        <div class="form-group">
                            <label for="supplierStatus">Status</label>
                            <select id="supplierStatus" name="status">
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeSupplierMgmtModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save Supplier</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.loadSuppliers();
        this.setupSupplierEventListeners();
    }

    setupCustomerEventListeners() {
        const customerMgmtForm = document.getElementById('customerMgmtForm');
        if (customerMgmtForm) {
            customerMgmtForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveCustomer();
            });
        }
    }

    setupSupplierEventListeners() {
        const supplierMgmtForm = document.getElementById('supplierMgmtForm');
        if (supplierMgmtForm) {
            supplierMgmtForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSupplier();
            });
        }
    }

    loadCustomers() {
        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            const customers = stored ? JSON.parse(stored) : [];
            
            this.renderCustomersTable(customers);
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    loadSuppliers() {
        try {
            const stored = localStorage.getItem(this.supplierStorageKey);
            let suppliers = stored ? JSON.parse(stored) : [];
            
            // Add sample suppliers if none exist
            if (suppliers.length === 0) {
                suppliers = this.createSampleSuppliers();
                localStorage.setItem(this.supplierStorageKey, JSON.stringify(suppliers));
            }
            
            this.renderSuppliersTable(suppliers);
        } catch (error) {
            console.error('Error loading suppliers:', error);
        }
    }

    createSampleSuppliers() {
        return [
            {
                id: Utils.generateId('SUP'),
                companyName: 'MediCorp Pharmaceuticals',
                contactPerson: 'Dr. Rajesh Kumar',
                phone: '011-25678901',
                email: 'rajesh@medicorp.com',
                address: '45 Industrial Estate, New Delhi - 110020',
                status: 'active',
                createdAt: new Date().toISOString()
            },
            {
                id: Utils.generateId('SUP'),
                companyName: 'HealthPlus Distributors',
                contactPerson: 'Ms. Priya Sharma',
                phone: '022-34567890',
                email: 'priya@healthplus.in',
                address: '12 Commerce Center, Mumbai - 400001',
                status: 'active',
                createdAt: new Date().toISOString()
            },
            {
                id: Utils.generateId('SUP'),
                companyName: 'Wellness Pharma Ltd',
                contactPerson: 'Mr. Amit Singh',
                phone: '080-45678901',
                email: 'amit@wellnesspharma.co.in',
                address: '78 Tech Park, Bangalore - 560001',
                status: 'inactive',
                createdAt: new Date().toISOString()
            }
        ];
    }

    renderCustomersTable(customers) {
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;

        if (customers.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="6">No customers found</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = customers.map(customer => {
            const purchaseCount = (customer.purchases && customer.purchases.length) || 0;
            const lastPurchase = customer.purchases && customer.purchases.length > 0 
                ? Utils.formatDate(customer.purchases[customer.purchases.length - 1].date)
                : 'No purchases';

            return `
                <tr>
                    <td><strong>${customer.name}</strong></td>
                    <td>${customer.phone}</td>
                    <td>${customer.address || 'N/A'}</td>
                    <td>${purchaseCount}</td>
                    <td>${lastPurchase}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit" onclick="editCustomerMgmt('${customer.id}')" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete" onclick="deleteCustomerMgmt('${customer.id}')" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderSuppliersTable(suppliers) {
        const tbody = document.getElementById('suppliersTableBody');
        if (!tbody) return;

        if (suppliers.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="7">No suppliers found</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = suppliers.map(supplier => `
            <tr>
                <td><strong>${supplier.companyName}</strong></td>
                <td>${supplier.contactPerson || 'N/A'}</td>
                <td>${supplier.phone}</td>
                <td>${supplier.email || 'N/A'}</td>
                <td>${supplier.address || 'N/A'}</td>
                <td>
                    <span class="status-badge ${supplier.status === 'active' ? 'available' : 'expired'}">
                        ${supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="editSupplierMgmt('${supplier.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="deleteSupplierMgmt('${supplier.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    saveCustomer() {
        const formData = new FormData(document.getElementById('customerMgmtForm'));
        const customerData = {
            name: formData.get('name').trim(),
            phone: formData.get('phone').trim(),
            address: formData.get('address').trim()
        };

        if (!customerData.name || !customerData.phone) {
            Utils.showToast('Name and phone are required!', 'error');
            return;
        }

        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            let customers = stored ? JSON.parse(stored) : [];

            const editId = this.currentEditCustomerId;
            
            if (editId) {
                // Update existing customer
                const index = customers.findIndex(c => c.id === editId);
                if (index !== -1) {
                    customers[index] = {
                        ...customers[index],
                        ...customerData,
                        updatedAt: new Date().toISOString()
                    };
                    Utils.showToast('Customer updated successfully!', 'success');
                }
            } else {
                // Check for duplicate phone
                const existingCustomer = customers.find(c => c.phone === customerData.phone);
                if (existingCustomer) {
                    Utils.showToast('Customer with this phone already exists!', 'error');
                    return;
                }

                // Add new customer
                const newCustomer = {
                    ...customerData,
                    id: Utils.generateId('CUST'),
                    createdAt: new Date().toISOString(),
                    purchases: []
                };
                customers.push(newCustomer);
                Utils.showToast('Customer added successfully!', 'success');
            }

            localStorage.setItem(this.customerStorageKey, JSON.stringify(customers));
            this.renderCustomersTable(customers);
            this.closeCustomerMgmtModal();
        } catch (error) {
            console.error('Error saving customer:', error);
            Utils.showToast('Error saving customer', 'error');
        }
    }

    saveSupplier() {
        const formData = new FormData(document.getElementById('supplierMgmtForm'));
        const supplierData = {
            companyName: formData.get('companyName').trim(),
            contactPerson: formData.get('contactPerson').trim(),
            phone: formData.get('phone').trim(),
            email: formData.get('email').trim(),
            address: formData.get('address').trim(),
            status: formData.get('status')
        };

        if (!supplierData.companyName || !supplierData.phone) {
            Utils.showToast('Company name and phone are required!', 'error');
            return;
        }

        try {
            const stored = localStorage.getItem(this.supplierStorageKey);
            let suppliers = stored ? JSON.parse(stored) : [];

            const editId = this.currentEditSupplierId;
            
            if (editId) {
                // Update existing supplier
                const index = suppliers.findIndex(s => s.id === editId);
                if (index !== -1) {
                    suppliers[index] = {
                        ...suppliers[index],
                        ...supplierData,
                        updatedAt: new Date().toISOString()
                    };
                    Utils.showToast('Supplier updated successfully!', 'success');
                }
            } else {
                // Add new supplier
                const newSupplier = {
                    ...supplierData,
                    id: Utils.generateId('SUP'),
                    createdAt: new Date().toISOString()
                };
                suppliers.push(newSupplier);
                Utils.showToast('Supplier added successfully!', 'success');
            }

            localStorage.setItem(this.supplierStorageKey, JSON.stringify(suppliers));
            this.renderSuppliersTable(suppliers);
            this.closeSupplierMgmtModal();
        } catch (error) {
            console.error('Error saving supplier:', error);
            Utils.showToast('Error saving supplier', 'error');
        }
    }

    openCustomerMgmtModal() {
        const modal = document.getElementById('customerMgmtModal');
        if (modal) {
            this.currentEditCustomerId = null;
            document.getElementById('customerMgmtModalTitle').textContent = 'Add Customer';
            document.getElementById('customerMgmtForm').reset();
            modal.classList.add('active');
        }
    }

    closeCustomerMgmtModal() {
        const modal = document.getElementById('customerMgmtModal');
        if (modal) {
            modal.classList.remove('active');
            this.currentEditCustomerId = null;
        }
    }

    openSupplierMgmtModal() {
        const modal = document.getElementById('supplierMgmtModal');
        if (modal) {
            this.currentEditSupplierId = null;
            document.getElementById('supplierMgmtModalTitle').textContent = 'Add Supplier';
            document.getElementById('supplierMgmtForm').reset();
            modal.classList.add('active');
        }
    }

    closeSupplierMgmtModal() {
        const modal = document.getElementById('supplierMgmtModal');
        if (modal) {
            modal.classList.remove('active');
            this.currentEditSupplierId = null;
        }
    }

    editCustomerMgmt(customerId) {
        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            const customers = stored ? JSON.parse(stored) : [];
            const customer = customers.find(c => c.id === customerId);
            
            if (!customer) return;

            this.currentEditCustomerId = customerId;
            
            // Fill form with customer data
            document.getElementById('customerMgmtName').value = customer.name;
            document.getElementById('customerMgmtPhone').value = customer.phone;
            document.getElementById('customerMgmtAddress').value = customer.address || '';

            // Update modal title
            document.getElementById('customerMgmtModalTitle').textContent = 'Edit Customer';
            
            this.openCustomerMgmtModal();
        } catch (error) {
            console.error('Error editing customer:', error);
        }
    }

    editSupplierMgmt(supplierId) {
        try {
            const stored = localStorage.getItem(this.supplierStorageKey);
            const suppliers = stored ? JSON.parse(stored) : [];
            const supplier = suppliers.find(s => s.id === supplierId);
            
            if (!supplier) return;

            this.currentEditSupplierId = supplierId;
            
            // Fill form with supplier data
            document.getElementById('supplierCompanyName').value = supplier.companyName;
            document.getElementById('supplierContactPerson').value = supplier.contactPerson || '';
            document.getElementById('supplierPhone').value = supplier.phone;
            document.getElementById('supplierEmail').value = supplier.email || '';
            document.getElementById('supplierAddress').value = supplier.address || '';
            document.getElementById('supplierStatus').value = supplier.status;

            // Update modal title
            document.getElementById('supplierMgmtModalTitle').textContent = 'Edit Supplier';
            
            this.openSupplierMgmtModal();
        } catch (error) {
            console.error('Error editing supplier:', error);
        }
    }

    deleteCustomerMgmt(customerId) {
        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            const customers = stored ? JSON.parse(stored) : [];
            const customer = customers.find(c => c.id === customerId);
            
            if (!customer) return;

            if (confirm(`Are you sure you want to delete customer "${customer.name}"?`)) {
                const updatedCustomers = customers.filter(c => c.id !== customerId);
                localStorage.setItem(this.customerStorageKey, JSON.stringify(updatedCustomers));
                this.renderCustomersTable(updatedCustomers);
                Utils.showToast('Customer deleted successfully!', 'success');
            }
        } catch (error) {
            console.error('Error deleting customer:', error);
            Utils.showToast('Error deleting customer', 'error');
        }
    }

    deleteSupplierMgmt(supplierId) {
        try {
            const stored = localStorage.getItem(this.supplierStorageKey);
            const suppliers = stored ? JSON.parse(stored) : [];
            const supplier = suppliers.find(s => s.id === supplierId);
            
            if (!supplier) return;

            if (confirm(`Are you sure you want to delete supplier "${supplier.companyName}"?`)) {
                const updatedSuppliers = suppliers.filter(s => s.id !== supplierId);
                localStorage.setItem(this.supplierStorageKey, JSON.stringify(updatedSuppliers));
                this.renderSuppliersTable(updatedSuppliers);
                Utils.showToast('Supplier deleted successfully!', 'success');
            }
        } catch (error) {
            console.error('Error deleting supplier:', error);
            Utils.showToast('Error deleting supplier', 'error');
        }
    }

    searchCustomersMgmt() {
        const searchTerm = document.getElementById('customerMgmtSearch').value.toLowerCase();
        
        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            const customers = stored ? JSON.parse(stored) : [];
            
            let filteredCustomers = customers;
            
            if (searchTerm) {
                filteredCustomers = customers.filter(customer => 
                    customer.name.toLowerCase().includes(searchTerm) ||
                    customer.phone.includes(searchTerm) ||
                    (customer.address && customer.address.toLowerCase().includes(searchTerm))
                );
            }
            
            this.renderCustomersTable(filteredCustomers);
        } catch (error) {
            console.error('Error searching customers:', error);
        }
    }

    searchSuppliersMgmt() {
        const searchTerm = document.getElementById('supplierMgmtSearch').value.toLowerCase();
        
        try {
            const stored = localStorage.getItem(this.supplierStorageKey);
            const suppliers = stored ? JSON.parse(stored) : [];
            
            let filteredSuppliers = suppliers;
            
            if (searchTerm) {
                filteredSuppliers = suppliers.filter(supplier => 
                    supplier.companyName.toLowerCase().includes(searchTerm) ||
                    (supplier.contactPerson && supplier.contactPerson.toLowerCase().includes(searchTerm)) ||
                    supplier.phone.includes(searchTerm) ||
                    (supplier.email && supplier.email.toLowerCase().includes(searchTerm))
                );
            }
            
            this.renderSuppliersTable(filteredSuppliers);
        } catch (error) {
            console.error('Error searching suppliers:', error);
        }
    }
}

// Global functions for HTML onclick handlers
function openCustomerMgmtModal() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.openCustomerMgmtModal();
    }
}

function closeCustomerMgmtModal() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.closeCustomerMgmtModal();
    }
}

function openSupplierMgmtModal() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.openSupplierMgmtModal();
    }
}

function closeSupplierMgmtModal() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.closeSupplierMgmtModal();
    }
}

function editCustomerMgmt(customerId) {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.editCustomerMgmt(customerId);
    }
}

function editSupplierMgmt(supplierId) {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.editSupplierMgmt(supplierId);
    }
}

function deleteCustomerMgmt(customerId) {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.deleteCustomerMgmt(customerId);
    }
}

function deleteSupplierMgmt(supplierId) {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.deleteSupplierMgmt(supplierId);
    }
}

function searchCustomersMgmt() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.searchCustomersMgmt();
    }
}

function searchSuppliersMgmt() {
    if (window.customerSupplierManager) {
        window.customerSupplierManager.searchSuppliersMgmt();
    }
}

// Initialize when pages are loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize when customer or supplier pages become active
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                const customersPage = document.getElementById('customers-page');
                const suppliersPage = document.getElementById('suppliers-page');
                
                if ((customersPage && customersPage.classList.contains('active')) ||
                    (suppliersPage && suppliersPage.classList.contains('active'))) {
                    if (!window.customerSupplierManager) {
                        window.customerSupplierManager = new CustomerSupplierManager();
                    }
                }
            }
        });
    });
    
    const customersPage = document.getElementById('customers-page');
    const suppliersPage = document.getElementById('suppliers-page');
    
    if (customersPage) {
        observer.observe(customersPage, { attributes: true });
        if (customersPage.classList.contains('active') && !window.customerSupplierManager) {
            window.customerSupplierManager = new CustomerSupplierManager();
        }
    }
    
    if (suppliersPage) {
        observer.observe(suppliersPage, { attributes: true });
        if (suppliersPage.classList.contains('active') && !window.customerSupplierManager) {
            window.customerSupplierManager = new CustomerSupplierManager();
        }
    }
});
