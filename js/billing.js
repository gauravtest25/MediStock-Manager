// Billing System
class BillingSystem {
    constructor() {
        this.cart = [];
        this.customers = [];
        this.currentCustomerId = null;
        this.billNumber = this.generateBillNumber();
        this.taxRate = 18; // GST rate
        this.discountRate = 0;
        this.cartStorageKey = 'medistock_current_cart';
        this.billStorageKey = 'medistock_bills';
        this.customerStorageKey = 'medistock_customers';
        this.init();
    }

    init() {
        this.loadCustomers();
        this.loadCart();
        this.setupBillingPage();
        this.renderCart();
        this.updateTotals();

        // Load medications dropdown for adding to cart
        this.loadMedicinesDropdown();
    }

    setupBillingPage() {
        // Replace the billing-page content
        const billingPage = document.getElementById('billing-page');
        if (billingPage) {
            billingPage.innerHTML = this.getBillingPageHTML();
            this.setupEventListeners();
        }
    }

    getBillingPageHTML() {
        return `
            <div class="page-header">
                <h1><i class="fas fa-cash-register"></i> Billing System</h1>
                <button class="btn btn-primary" onclick="openNewBillModal()">
                    <i class="fas fa-plus"></i> New Bill
                </button>
            </div>

            <div class="billing-container">
                <div class="billing-grid">
                    <div class="billing-customer-details">
                        <div class="billing-section">
                            <h3><i class="fas fa-user"></i> Customer Details</h3>
                            <div id="customerDetails">
                                <p class="no-data">No customer selected</p>
                            </div>
                            <button class="btn btn-secondary" onclick="openCustomerModal()">
                                <i class="fas fa-user-plus"></i> Select/Add Customer
                            </button>
                        </div>
                        
                        <div class="billing-section">
                            <h3><i class="fas fa-pills"></i> Add Medicines</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="medicineSelect">Select Medicine</label>
                                    <select id="medicineSelect" class="form-control">
                                        <option value="">-- Select Medicine --</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="medicineQuantity">Quantity</label>
                                    <input type="number" id="medicineQuantity" class="form-control" min="1" value="1">
                                </div>
                            </div>
                            <button class="btn btn-primary" onclick="addToCart()">
                                <i class="fas fa-cart-plus"></i> Add to Cart
                            </button>
                        </div>
                    </div>

                    <div class="billing-cart">
                        <div class="billing-section">
                            <h3><i class="fas fa-shopping-cart"></i> Bill Items</h3>
                            <div class="cart-container">
                                <table class="data-table" id="cartTable">
                                    <thead>
                                        <tr>
                                            <th>Medicine</th>
                                            <th>Price</th>
                                            <th>Qty</th>
                                            <th>Amount</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody id="cartTableBody">
                                        <tr class="no-data">
                                            <td colspan="5">Cart is empty</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div class="billing-section">
                            <h3><i class="fas fa-calculator"></i> Bill Summary</h3>
                            <div class="bill-summary">
                                <div class="summary-row">
                                    <span>Subtotal:</span>
                                    <span id="billSubtotal">₹0.00</span>
                                </div>
                                <div class="summary-row">
                                    <span>GST (18%):</span>
                                    <span id="billTax">₹0.00</span>
                                </div>
                                <div class="summary-row">
                                    <span>Discount:</span>
                                    <div class="discount-input">
                                        <input type="number" id="discountPercent" min="0" max="100" value="0" onchange="updateDiscount()">
                                        <span>%</span>
                                    </div>
                                    <span id="billDiscount">₹0.00</span>
                                </div>
                                <div class="summary-row total">
                                    <span>Total Amount:</span>
                                    <span id="billTotal">₹0.00</span>
                                </div>
                            </div>
                            <div class="bill-actions">
                                <button class="btn btn-secondary" onclick="clearCart()">
                                    <i class="fas fa-trash"></i> Clear Cart
                                </button>
                                <button class="btn btn-success" onclick="generateInvoice()">
                                    <i class="fas fa-file-invoice"></i> Generate Invoice
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Customer Modal -->
            <div id="customerModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Select Customer</h3>
                        <button class="close-btn" onclick="closeCustomerModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="customer-search">
                            <input type="text" id="customerSearch" placeholder="Search customers..." oninput="searchCustomers()">
                        </div>
                        <div class="customer-list" id="customerList">
                            <p class="no-data">No customers found</p>
                        </div>
                        <div class="customer-form">
                            <h4>Add New Customer</h4>
                            <form id="customerForm">
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="customerName">Name *</label>
                                        <input type="text" id="customerName" required>
                                    </div>
                                    <div class="form-group">
                                        <label for="customerPhone">Phone *</label>
                                        <input type="text" id="customerPhone" required>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label for="customerAddress">Address</label>
                                    <textarea id="customerAddress" rows="2"></textarea>
                                </div>
                                <div class="form-actions">
                                    <button type="submit" class="btn btn-primary">Save & Select</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Invoice Modal -->
            <div id="invoiceModal" class="modal">
                <div class="modal-content invoice-modal">
                    <div class="modal-header">
                        <h3>Invoice</h3>
                        <button class="close-btn" onclick="closeInvoiceModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div id="invoiceContent" class="invoice-content">
                            <!-- Invoice will be generated here -->
                        </div>
                        <div class="invoice-actions">
                            <button class="btn btn-primary" onclick="printInvoice()">
                                <i class="fas fa-print"></i> Print Invoice
                            </button>
                            <button class="btn btn-success" onclick="saveBill()">
                                <i class="fas fa-save"></i> Save & Complete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- New Bill Modal -->
            <div id="newBillModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Create New Bill</h3>
                        <button class="close-btn" onclick="closeNewBillModal()">&times;</button>
                    </div>
                    <div class="modal-body new-bill-confirm">
                        <div class="warning-icon">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <p>Creating a new bill will clear the current cart. Are you sure you want to continue?</p>
                        <div class="form-actions">
                            <button class="btn btn-secondary" onclick="closeNewBillModal()">Cancel</button>
                            <button class="btn btn-primary" onclick="startNewBill()">Create New Bill</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Customer form submission
        const customerForm = document.getElementById('customerForm');
        if (customerForm) {
            customerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addCustomer();
            });
        }
    }

    loadMedicinesDropdown() {
        const select = document.getElementById('medicineSelect');
        if (!select) return;

        const medicines = this.getMedicinesFromStorage();
        
        // Sort medicines by name
        medicines.sort((a, b) => a.name.localeCompare(b.name));
        
        // Clear existing options
        select.innerHTML = '<option value="">-- Select Medicine --</option>';
        
        // Filter out expired or out of stock medicines
        const today = new Date();
        const validMedicines = medicines.filter(medicine => 
            new Date(medicine.expiry) >= today && medicine.quantity > 0
        );
        
        // Add medicines to dropdown
        validMedicines.forEach(medicine => {
            const option = document.createElement('option');
            option.value = medicine.id;
            option.textContent = `${medicine.name} (${medicine.category}) - ₹${medicine.price.toFixed(2)}`;
            option.dataset.price = medicine.price;
            option.dataset.available = medicine.quantity;
            select.appendChild(option);
        });
    }

    getMedicinesFromStorage() {
        try {
            const stored = localStorage.getItem('medistock_medicines');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading medicines:', error);
            return [];
        }
    }

    getMedicineById(id) {
        const medicines = this.getMedicinesFromStorage();
        return medicines.find(m => m.id === id);
    }

    loadCustomers() {
        try {
            const stored = localStorage.getItem(this.customerStorageKey);
            this.customers = stored ? JSON.parse(stored) : [];
            
            // Add sample customer if none exists
            if (this.customers.length === 0) {
                this.addSampleCustomers();
            }
            
            this.renderCustomerList();
        } catch (error) {
            console.error('Error loading customers:', error);
            this.customers = [];
        }
    }

    addSampleCustomers() {
        const sampleCustomers = [
            {
                id: Utils.generateId('CUST'),
                name: 'Rahul Sharma',
                phone: '9876543210',
                address: '123 Main Street, New Delhi',
                createdAt: new Date().toISOString(),
                purchases: []
            },
            {
                id: Utils.generateId('CUST'),
                name: 'Priya Patel',
                phone: '8765432109',
                address: '456 Park Avenue, Mumbai',
                createdAt: new Date().toISOString(),
                purchases: []
            }
        ];
        
        this.customers = sampleCustomers;
        this.saveCustomers();
    }

    saveCustomers() {
        try {
            localStorage.setItem(this.customerStorageKey, JSON.stringify(this.customers));
        } catch (error) {
            console.error('Error saving customers:', error);
            Utils.showToast('Error saving customer data', 'error');
        }
    }

    renderCustomerList() {
        const customerList = document.getElementById('customerList');
        if (!customerList) return;
        
        if (this.customers.length === 0) {
            customerList.innerHTML = '<p class="no-data">No customers found</p>';
            return;
        }
        
        customerList.innerHTML = this.customers.map(customer => `
            <div class="customer-item" onclick="selectCustomer('${customer.id}')">
                <div class="customer-info">
                    <h4>${customer.name}</h4>
                    <p><i class="fas fa-phone"></i> ${customer.phone}</p>
                    ${customer.address ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.address}</p>` : ''}
                </div>
                <div class="customer-select">
                    <i class="fas fa-chevron-right"></i>
                </div>
            </div>
        `).join('');
    }

    searchCustomers() {
        const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
        const customerList = document.getElementById('customerList');
        
        if (!customerList) return;
        
        if (!searchTerm) {
            this.renderCustomerList();
            return;
        }
        
        const filteredCustomers = this.customers.filter(customer => 
            customer.name.toLowerCase().includes(searchTerm) ||
            customer.phone.includes(searchTerm) ||
            (customer.address && customer.address.toLowerCase().includes(searchTerm))
        );
        
        if (filteredCustomers.length === 0) {
            customerList.innerHTML = '<p class="no-data">No matching customers found</p>';
            return;
        }
        
        customerList.innerHTML = filteredCustomers.map(customer => `
            <div class="customer-item" onclick="selectCustomer('${customer.id}')">
                <div class="customer-info">
                    <h4>${customer.name}</h4>
                    <p><i class="fas fa-phone"></i> ${customer.phone}</p>
                    ${customer.address ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.address}</p>` : ''}
                </div>
                <div class="customer-select">
                    <i class="fas fa-chevron-right"></i>
                </div>
            </div>
        `).join('');
    }

    addCustomer() {
        const name = document.getElementById('customerName').value.trim();
        const phone = document.getElementById('customerPhone').value.trim();
        const address = document.getElementById('customerAddress').value.trim();
        
        if (!name || !phone) {
            Utils.showToast('Name and phone are required!', 'error');
            return;
        }
        
        // Check for duplicate phone
        const existingCustomer = this.customers.find(c => c.phone === phone);
        if (existingCustomer) {
            // Select the existing customer instead
            this.selectCustomer(existingCustomer.id);
            closeCustomerModal();
            Utils.showToast('Customer with this phone already exists. Selected the existing customer.', 'info');
            return;
        }
        
        const newCustomer = {
            id: Utils.generateId('CUST'),
            name,
            phone,
            address,
            createdAt: new Date().toISOString(),
            purchases: []
        };
        
        this.customers.push(newCustomer);
        this.saveCustomers();
        
        // Select the new customer
        this.selectCustomer(newCustomer.id);
        closeCustomerModal();
        
        Utils.showToast('Customer added successfully!', 'success');
    }

    selectCustomer(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (!customer) return;
        
        this.currentCustomerId = customerId;
        
        // Update the customer details section
        const customerDetails = document.getElementById('customerDetails');
        if (customerDetails) {
            customerDetails.innerHTML = `
                <div class="selected-customer">
                    <h4>${customer.name}</h4>
                    <p><i class="fas fa-phone"></i> ${customer.phone}</p>
                    ${customer.address ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.address}</p>` : ''}
                </div>
            `;
        }
        
        closeCustomerModal();
        this.saveCart(); // Save updated cart with customer info
    }

    loadCart() {
        try {
            const storedCart = localStorage.getItem(this.cartStorageKey);
            if (storedCart) {
                const cartData = JSON.parse(storedCart);
                this.cart = cartData.items || [];
                this.currentCustomerId = cartData.customerId;
                this.billNumber = cartData.billNumber || this.generateBillNumber();
                this.discountRate = cartData.discountRate || 0;
                
                // Load the discount rate into the input
                const discountInput = document.getElementById('discountPercent');
                if (discountInput) {
                    discountInput.value = this.discountRate;
                }
                
                // If there's a customer, load their details
                if (this.currentCustomerId) {
                    const customer = this.customers.find(c => c.id === this.currentCustomerId);
                    if (customer) {
                        const customerDetails = document.getElementById('customerDetails');
                        if (customerDetails) {
                            customerDetails.innerHTML = `
                                <div class="selected-customer">
                                    <h4>${customer.name}</h4>
                                    <p><i class="fas fa-phone"></i> ${customer.phone}</p>
                                    ${customer.address ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.address}</p>` : ''}
                                </div>
                            `;
                        }
                    }
                }
            } else {
                this.cart = [];
                this.currentCustomerId = null;
                this.billNumber = this.generateBillNumber();
                this.discountRate = 0;
            }
        } catch (error) {
            console.error('Error loading cart:', error);
            this.cart = [];
            this.currentCustomerId = null;
            this.billNumber = this.generateBillNumber();
            this.discountRate = 0;
        }
    }

    saveCart() {
        try {
            const cartData = {
                items: this.cart,
                customerId: this.currentCustomerId,
                billNumber: this.billNumber,
                discountRate: this.discountRate
            };
            localStorage.setItem(this.cartStorageKey, JSON.stringify(cartData));
        } catch (error) {
            console.error('Error saving cart:', error);
        }
    }

    generateBillNumber() {
        const date = new Date();
        const year = date.getFullYear().toString().substr(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `BILL-${year}${month}${day}-${random}`;
    }

    addToCart() {
        const medicineSelect = document.getElementById('medicineSelect');
        const quantityInput = document.getElementById('medicineQuantity');
        
        if (!medicineSelect || !quantityInput) return;
        
        const medicineId = medicineSelect.value;
        const quantity = parseInt(quantityInput.value);
        
        if (!medicineId) {
            Utils.showToast('Please select a medicine', 'error');
            return;
        }
        
        if (!quantity || quantity <= 0) {
            Utils.showToast('Please enter a valid quantity', 'error');
            return;
        }
        
        const medicine = this.getMedicineById(medicineId);
        if (!medicine) {
            Utils.showToast('Medicine not found', 'error');
            return;
        }
        
        // Check if there's enough stock
        if (quantity > medicine.quantity) {
            Utils.showToast(`Only ${medicine.quantity} units available in stock`, 'error');
            return;
        }
        
        // Check if already in cart
        const existingItem = this.cart.find(item => item.medicineId === medicineId);
        if (existingItem) {
            // Check if new total quantity exceeds available stock
            const totalQuantity = existingItem.quantity + quantity;
            if (totalQuantity > medicine.quantity) {
                Utils.showToast(`Cannot add more. Total would exceed available stock (${medicine.quantity})`, 'error');
                return;
            }
            
            // Update quantity
            existingItem.quantity = totalQuantity;
            existingItem.amount = totalQuantity * medicine.price;
        } else {
            // Add new item
            this.cart.push({
                medicineId,
                name: medicine.name,
                price: medicine.price,
                quantity,
                amount: quantity * medicine.price
            });
        }
        
        // Reset the form
        quantityInput.value = 1;
        medicineSelect.selectedIndex = 0;
        
        // Update cart UI
        this.renderCart();
        this.updateTotals();
        this.saveCart();
        
        Utils.showToast('Added to cart successfully', 'success');
    }

    renderCart() {
        const cartBody = document.getElementById('cartTableBody');
        if (!cartBody) return;
        
        if (this.cart.length === 0) {
            cartBody.innerHTML = `
                <tr class="no-data">
                    <td colspan="5">Cart is empty</td>
                </tr>
            `;
            return;
        }
        
        cartBody.innerHTML = this.cart.map((item, index) => `
            <tr>
                <td>${item.name}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>
                    <div class="quantity-control">
                        <button class="qty-btn minus" onclick="updateCartItemQuantity(${index}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn plus" onclick="updateCartItemQuantity(${index}, 1)">+</button>
                    </div>
                </td>
                <td>₹${item.amount.toFixed(2)}</td>
                <td>
                    <button class="action-btn delete" onclick="removeCartItem(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateCartItemQuantity(index, change) {
        const item = this.cart[index];
        if (!item) return;
        
        const medicine = this.getMedicineById(item.medicineId);
        if (!medicine) return;
        
        const newQuantity = item.quantity + change;
        
        // Validate new quantity
        if (newQuantity <= 0) {
            if (confirm('Remove this item from cart?')) {
                this.removeCartItem(index);
            }
            return;
        }
        
        // Check if enough stock
        if (newQuantity > medicine.quantity) {
            Utils.showToast(`Only ${medicine.quantity} units available in stock`, 'error');
            return;
        }
        
        // Update quantity and amount
        item.quantity = newQuantity;
        item.amount = newQuantity * item.price;
        
        // Update UI
        this.renderCart();
        this.updateTotals();
        this.saveCart();
    }

    removeCartItem(index) {
        this.cart.splice(index, 1);
        this.renderCart();
        this.updateTotals();
        this.saveCart();
        Utils.showToast('Item removed from cart', 'info');
    }

    updateTotals() {
        const subtotalElem = document.getElementById('billSubtotal');
        const taxElem = document.getElementById('billTax');
        const discountElem = document.getElementById('billDiscount');
        const totalElem = document.getElementById('billTotal');
        
        if (!subtotalElem || !taxElem || !discountElem || !totalElem) return;
        
        // Calculate subtotal
        const subtotal = this.cart.reduce((sum, item) => sum + item.amount, 0);
        
        // Calculate tax
        const tax = subtotal * (this.taxRate / 100);
        
        // Calculate discount
        const discount = (subtotal + tax) * (this.discountRate / 100);
        
        // Calculate total
        const total = subtotal + tax - discount;
        
        // Update UI
        subtotalElem.textContent = `₹${subtotal.toFixed(2)}`;
        taxElem.textContent = `₹${tax.toFixed(2)}`;
        discountElem.textContent = `₹${discount.toFixed(2)}`;
        totalElem.textContent = `₹${total.toFixed(2)}`;
    }

    updateDiscount() {
        const discountInput = document.getElementById('discountPercent');
        if (!discountInput) return;
        
        const discountValue = parseFloat(discountInput.value);
        
        // Validate discount
        if (isNaN(discountValue) || discountValue < 0) {
            discountInput.value = 0;
            this.discountRate = 0;
        } else if (discountValue > 100) {
            discountInput.value = 100;
            this.discountRate = 100;
        } else {
            this.discountRate = discountValue;
        }
        
        this.updateTotals();
        this.saveCart();
    }

    clearCart() {
        if (this.cart.length === 0) return;
        
        if (confirm('Are you sure you want to clear the cart?')) {
            this.cart = [];
            this.renderCart();
            this.updateTotals();
            this.saveCart();
            Utils.showToast('Cart cleared', 'info');
        }
    }

    generateInvoice() {
        if (this.cart.length === 0) {
            Utils.showToast('Cart is empty. Please add items to generate invoice.', 'error');
            return;
        }
        
        if (!this.currentCustomerId) {
            Utils.showToast('Please select a customer first', 'error');
            openCustomerModal();
            return;
        }
        
        const customer = this.customers.find(c => c.id === this.currentCustomerId);
        if (!customer) {
            Utils.showToast('Customer not found. Please select a customer.', 'error');
            return;
        }
        
        // Calculate totals
        const subtotal = this.cart.reduce((sum, item) => sum + item.amount, 0);
        const tax = subtotal * (this.taxRate / 100);
        const discount = (subtotal + tax) * (this.discountRate / 100);
        const total = subtotal + tax - discount;
        
        // Get invoice content element
        const invoiceContent = document.getElementById('invoiceContent');
        if (!invoiceContent) return;
        
        // Generate invoice HTML
        const invoiceHTML = `
            <div class="invoice-header">
                <div class="invoice-title">
                    <h2>MediStock Manager</h2>
                    <p>Hospital Medical Store</p>
                </div>
                <div class="invoice-info">
                    <div class="invoice-number">
                        <h3>INVOICE</h3>
                        <p><strong>Bill No:</strong> ${this.billNumber}</p>
                        <p><strong>Date:</strong> ${Utils.formatDate(new Date())}</p>
                    </div>
                </div>
            </div>
            
            <div class="invoice-addresses">
                <div class="invoice-from">
                    <h4>From:</h4>
                    <p><strong>MediStock Manager</strong></p>
                    <p>123 Hospital Street</p>
                    <p>MediCity, State - 123456</p>
                    <p>Phone: +91 9876543210</p>
                </div>
                <div class="invoice-to">
                    <h4>Bill To:</h4>
                    <p><strong>${customer.name}</strong></p>
                    <p>Phone: ${customer.phone}</p>
                    ${customer.address ? `<p>${customer.address}</p>` : ''}
                </div>
            </div>
            
            <div class="invoice-items">
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Medicine Name</th>
                            <th>Price</th>
                            <th>Qty</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.cart.map((item, index) => `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${item.name}</td>
                                <td>₹${item.price.toFixed(2)}</td>
                                <td>${item.quantity}</td>
                                <td>₹${item.amount.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="invoice-summary">
                <div class="summary-item">
                    <span>Subtotal:</span>
                    <span>₹${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-item">
                    <span>GST (${this.taxRate}%):</span>
                    <span>₹${tax.toFixed(2)}</span>
                </div>
                ${this.discountRate > 0 ? `
                    <div class="summary-item">
                        <span>Discount (${this.discountRate}%):</span>
                        <span>₹${discount.toFixed(2)}</span>
                    </div>
                ` : ''}
                <div class="summary-item total">
                    <span>Total Amount:</span>
                    <span>₹${total.toFixed(2)}</span>
                </div>
            </div>
            
            <div class="invoice-footer">
                <p><strong>Payment Method:</strong> Cash</p>
                <p><strong>Note:</strong> This is a computer-generated invoice and doesn't require a signature.</p>
                <p>Thank you for your purchase!</p>
            </div>
        `;
        
        // Set the invoice content
        invoiceContent.innerHTML = invoiceHTML;
        
        // Show the invoice modal
        const invoiceModal = document.getElementById('invoiceModal');
        if (invoiceModal) {
            invoiceModal.classList.add('active');
        }
    }

    saveBill() {
        if (this.cart.length === 0) {
            Utils.showToast('Cannot save empty bill', 'error');
            return;
        }
        
        if (!this.currentCustomerId) {
            Utils.showToast('Please select a customer first', 'error');
            return;
        }
        
        // Get existing bills
        let bills = [];
        try {
            const storedBills = localStorage.getItem(this.billStorageKey);
            bills = storedBills ? JSON.parse(storedBills) : [];
        } catch (error) {
            console.error('Error loading bills:', error);
            bills = [];
        }
        
        // Calculate totals
        const subtotal = this.cart.reduce((sum, item) => sum + item.amount, 0);
        const tax = subtotal * (this.taxRate / 100);
        const discount = (subtotal + tax) * (this.discountRate / 100);
        const total = subtotal + tax - discount;
        
        // Create new bill object
        const newBill = {
            id: Utils.generateId('BILL'),
            billNumber: this.billNumber,
            customerId: this.currentCustomerId,
            items: [...this.cart],
            subtotal,
            taxRate: this.taxRate,
            tax,
            discountRate: this.discountRate,
            discount,
            total,
            date: new Date().toISOString(),
            status: 'completed',
            paymentMethod: 'cash'
        };
        
        // Add to bills array
        bills.push(newBill);
        
        // Save to localStorage
        try {
            localStorage.setItem(this.billStorageKey, JSON.stringify(bills));
        } catch (error) {
            console.error('Error saving bill:', error);
            Utils.showToast('Error saving bill', 'error');
            return;
        }
        
        // Update customer purchase history
        this.updateCustomerPurchaseHistory(newBill);
        
        // Update medicine stock
        this.updateMedicineStock();
        
        // Clear the cart
        this.cart = [];
        this.currentCustomerId = null;
        this.billNumber = this.generateBillNumber();
        this.discountRate = 0;
        this.saveCart();
        
        // Update UI
        this.renderCart();
        this.updateTotals();
        
        // Reset customer details
        const customerDetails = document.getElementById('customerDetails');
        if (customerDetails) {
            customerDetails.innerHTML = '<p class="no-data">No customer selected</p>';
        }
        
        // Reset discount input
        const discountInput = document.getElementById('discountPercent');
        if (discountInput) {
            discountInput.value = 0;
        }
        
        // Close the invoice modal
        closeInvoiceModal();
        
        Utils.showToast('Bill saved successfully!', 'success');
        
        // Update dashboard stats if available
        if (window.dashboardManager) {
            window.dashboardManager.updateStats();
        }
    }

    updateCustomerPurchaseHistory(bill) {
        const customer = this.customers.find(c => c.id === bill.customerId);
        if (!customer) return;
        
        // Add to customer's purchase history
        if (!customer.purchases) {
            customer.purchases = [];
        }
        
        customer.purchases.push({
            billId: bill.id,
            billNumber: bill.billNumber,
            date: bill.date,
            total: bill.total,
            itemCount: bill.items.length
        });
        
        // Save updated customers
        this.saveCustomers();
    }

    updateMedicineStock() {
        // Get all medicines
        const medicines = this.getMedicinesFromStorage();
        
        // Update quantities based on cart items
        this.cart.forEach(item => {
            const medicineIndex = medicines.findIndex(m => m.id === item.medicineId);
            if (medicineIndex !== -1) {
                medicines[medicineIndex].quantity -= item.quantity;
                if (medicines[medicineIndex].quantity < 0) {
                    medicines[medicineIndex].quantity = 0;
                }
            }
        });
        
        // Save updated medicines
        try {
            localStorage.setItem('medistock_medicines', JSON.stringify(medicines));
        } catch (error) {
            console.error('Error updating medicine stock:', error);
        }
    }

    printInvoice() {
        const invoiceContent = document.getElementById('invoiceContent');
        if (!invoiceContent) return;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>MediStock Invoice</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        margin: 0;
                        padding: 20px;
                    }
                    .invoice-header {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 30px;
                    }
                    .invoice-title h2 {
                        margin: 0;
                        color: #2c3e50;
                    }
                    .invoice-title p {
                        margin: 5px 0 0;
                        color: #7f8c8d;
                    }
                    .invoice-info {
                        text-align: right;
                    }
                    .invoice-number h3 {
                        margin: 0;
                        color: #2c3e50;
                    }
                    .invoice-number p {
                        margin: 5px 0;
                    }
                    .invoice-addresses {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 30px;
                    }
                    .invoice-from, .invoice-to {
                        width: 45%;
                    }
                    .invoice-from h4, .invoice-to h4 {
                        margin: 0 0 10px;
                        color: #2c3e50;
                        border-bottom: 1px solid #eee;
                        padding-bottom: 5px;
                    }
                    .invoice-from p, .invoice-to p {
                        margin: 5px 0;
                    }
                    .invoice-items {
                        margin-bottom: 30px;
                    }
                    .invoice-items table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    .invoice-items th {
                        background-color: #f9f9f9;
                        border-bottom: 2px solid #ddd;
                        padding: 10px;
                        text-align: left;
                    }
                    .invoice-items td {
                        border-bottom: 1px solid #ddd;
                        padding: 10px;
                    }
                    .invoice-summary {
                        margin-left: auto;
                        width: 40%;
                        margin-bottom: 30px;
                    }
                    .summary-item {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 5px;
                    }
                    .summary-item.total {
                        font-weight: bold;
                        font-size: 1.2em;
                        border-top: 2px solid #ddd;
                        padding-top: 5px;
                    }
                    .invoice-footer {
                        border-top: 1px solid #ddd;
                        padding-top: 20px;
                        text-align: center;
                        font-size: 0.9em;
                        color: #7f8c8d;
                    }
                </style>
            </head>
            <body>
                ${invoiceContent.innerHTML}
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        
        // Print after a short delay to ensure styles are loaded
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    }

    startNewBill() {
        this.cart = [];
        this.currentCustomerId = null;
        this.billNumber = this.generateBillNumber();
        this.discountRate = 0;
        
        // Reset discount input
        const discountInput = document.getElementById('discountPercent');
        if (discountInput) {
            discountInput.value = 0;
        }
        
        // Update UI
        this.renderCart();
        this.updateTotals();
        this.saveCart();
        
        // Reset customer details
        const customerDetails = document.getElementById('customerDetails');
        if (customerDetails) {
            customerDetails.innerHTML = '<p class="no-data">No customer selected</p>';
        }
        
        // Close the modal
        closeNewBillModal();
        
        Utils.showToast('New bill created', 'success');
    }
}

// Global functions for HTML onclick handlers
function openCustomerModal() {
    const modal = document.getElementById('customerModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeCustomerModal() {
    const modal = document.getElementById('customerModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function openInvoiceModal() {
    const modal = document.getElementById('invoiceModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeInvoiceModal() {
    const modal = document.getElementById('invoiceModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function openNewBillModal() {
    const modal = document.getElementById('newBillModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeNewBillModal() {
    const modal = document.getElementById('newBillModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function selectCustomer(customerId) {
    if (window.billingSystem) {
        window.billingSystem.selectCustomer(customerId);
    }
}

function addToCart() {
    if (window.billingSystem) {
        window.billingSystem.addToCart();
    }
}

function updateCartItemQuantity(index, change) {
    if (window.billingSystem) {
        window.billingSystem.updateCartItemQuantity(index, change);
    }
}

function removeCartItem(index) {
    if (window.billingSystem) {
        window.billingSystem.removeCartItem(index);
    }
}

function clearCart() {
    if (window.billingSystem) {
        window.billingSystem.clearCart();
    }
}

function updateDiscount() {
    if (window.billingSystem) {
        window.billingSystem.updateDiscount();
    }
}

function generateInvoice() {
    if (window.billingSystem) {
        window.billingSystem.generateInvoice();
    }
}

function printInvoice() {
    if (window.billingSystem) {
        window.billingSystem.printInvoice();
    }
}

function saveBill() {
    if (window.billingSystem) {
        window.billingSystem.saveBill();
    }
}

function searchCustomers() {
    if (window.billingSystem) {
        window.billingSystem.searchCustomers();
    }
}

function startNewBill() {
    if (window.billingSystem) {
        window.billingSystem.startNewBill();
    }
}

// Initialize billing system when the dashboard page loads and the billing tab is shown
document.addEventListener('DOMContentLoaded', () => {
    // Load billing system when needed
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                const billingPage = document.getElementById('billing-page');
                if (billingPage && billingPage.classList.contains('active') && !window.billingSystem) {
                    window.billingSystem = new BillingSystem();
                }
            }
        });
    });
    
    const billingPage = document.getElementById('billing-page');
    if (billingPage) {
        observer.observe(billingPage, { attributes: true });
        
        // Initialize if page is already active
        if (billingPage.classList.contains('active')) {
            window.billingSystem = new BillingSystem();
        }
    }
});
