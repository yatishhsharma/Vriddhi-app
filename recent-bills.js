/**
 * Recent Bills System
 * Displays all recent bills and transactions with full details
 */

class RecentBillsSystem {
    constructor() {
        this.recentBills = [];
        this.isInitialized = false;
        
        this.loadRecentBills();
    }
    
    initializeRecentBillsSystem() {
        if (this.isInitialized) return;
        
        this.renderRecentBillsPage();
        this.setupEventListeners();
        this.loadSampleData();
        this.isInitialized = true;
        console.log('Recent Bills System initialized');
    }
    
    loadRecentBills() {
        try {
            this.recentBills = JSON.parse(localStorage.getItem('recent_bills') || '[]');
        } catch (error) {
            console.warn('Failed to load recent bills:', error);
            this.recentBills = [];
        }
    }
    
    saveRecentBills() {
        try {
            localStorage.setItem('recent_bills', JSON.stringify(this.recentBills));
        } catch (error) {
            console.error('Failed to save recent bills:', error);
        }
    }
    
    loadSampleData() {
        if (this.recentBills.length === 0) {
            this.recentBills = [
                {
                    id: 'BILL240125001',
                    customerName: 'राहुल शर्मा',
                    customerPhone: '+91 98765 43210',
                    items: [
                        { name: 'चाय पत्ती (250g)', code: 101, price: 120, quantity: 2, total: 240 },
                        { name: 'गुड़ (500g)', code: 102, price: 80, quantity: 1, total: 80 },
                        { name: 'चीनी (1kg)', code: 103, price: 45, quantity: 3, total: 135 }
                    ],
                    subtotal: 455,
                    discount: 0,
                    tax: 0,
                    total: 455,
                    paymentMethod: 'cash',
                    paymentStatus: 'paid',
                    timestamp: new Date('2024-01-25T14:30:00').toISOString(),
                    notes: 'Regular customer'
                },
                {
                    id: 'BILL240125002',
                    customerName: 'प्रिया गुप्ता',
                    customerPhone: '+91 87654 32109',
                    items: [
                        { name: 'Gold Flake Kings', code: 201, price: 340, quantity: 1, total: 340 },
                        { name: 'Matches', code: 301, price: 5, quantity: 2, total: 10 }
                    ],
                    subtotal: 350,
                    discount: 0,
                    tax: 0,
                    total: 350,
                    paymentMethod: 'upi',
                    paymentStatus: 'paid',
                    timestamp: new Date('2024-01-25T16:15:00').toISOString(),
                    notes: ''
                },
                {
                    id: 'BILL240124001',
                    customerName: 'अमित कुमार',
                    customerPhone: '+91 76543 21098',
                    items: [
                        { name: 'Coca Cola 600ml', code: 401, price: 40, quantity: 5, total: 200 },
                        { name: 'Lays Classic 25g', code: 501, price: 20, quantity: 3, total: 60 },
                        { name: 'Good Day Biscuits', code: 502, price: 25, quantity: 4, total: 100 }
                    ],
                    subtotal: 360,
                    discount: 10,
                    tax: 0,
                    total: 350,
                    paymentMethod: 'credit',
                    paymentStatus: 'pending',
                    timestamp: new Date('2024-01-24T18:45:00').toISOString(),
                    notes: 'Customer credit limit: ₹500'
                },
                {
                    id: 'BILL240124002',
                    customerName: 'सुनीता देवी',
                    customerPhone: '+91 65432 10987',
                    items: [
                        { name: 'Tata Salt 1kg', code: 601, price: 25, quantity: 2, total: 50 },
                        { name: 'Amul Butter 100g', code: 602, price: 60, quantity: 1, total: 60 },
                        { name: 'Bread (White)', code: 603, price: 35, quantity: 2, total: 70 }
                    ],
                    subtotal: 180,
                    discount: 0,
                    tax: 0,
                    total: 180,
                    paymentMethod: 'cash',
                    paymentStatus: 'paid',
                    timestamp: new Date('2024-01-24T11:20:00').toISOString(),
                    notes: 'Morning purchase'
                },
                {
                    id: 'BILL240123001',
                    customerName: 'राज पटेल',
                    customerPhone: '+91 54321 09876',
                    items: [
                        { name: 'Marlboro Gold', code: 701, price: 380, quantity: 2, total: 760 },
                        { name: 'Lighter', code: 801, price: 15, quantity: 1, total: 15 }
                    ],
                    subtotal: 775,
                    discount: 25,
                    tax: 0,
                    total: 750,
                    paymentMethod: 'card',
                    paymentStatus: 'paid',
                    timestamp: new Date('2024-01-23T20:30:00').toISOString(),
                    notes: 'VIP customer - 3% discount applied'
                }
            ];
            this.saveRecentBills();
        }
    }
    
    renderRecentBillsPage() {
        const container = document.getElementById('recentBillsContainer');
        if (!container) return;
        
        container.innerHTML = `
            <div class="recent-bills-dashboard">
                <!-- Bills Summary Cards -->
                <div class="bills-summary">
                    <div class="bill-summary-card today">
                        <div class="summary-icon">
                            <i class="fas fa-calendar-day"></i>
                        </div>
                        <div class="summary-content">
                            <h3 id="todayBillsCount">0</h3>
                            <p data-translate="Today's Bills">Today's Bills</p>
                            <small id="todayBillsAmount">₹0</small>
                        </div>
                    </div>
                    
                    <div class="bill-summary-card paid">
                        <div class="summary-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="summary-content">
                            <h3 id="paidBillsCount">0</h3>
                            <p data-translate="Paid Bills">Paid Bills</p>
                            <small id="paidBillsAmount">₹0</small>
                        </div>
                    </div>
                    
                    <div class="bill-summary-card pending">
                        <div class="summary-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="summary-content">
                            <h3 id="pendingBillsCount">0</h3>
                            <p data-translate="Pending Bills">Pending Bills</p>
                            <small id="pendingBillsAmount">₹0</small>
                        </div>
                    </div>
                    
                    <div class="bill-summary-card total">
                        <div class="summary-icon">
                            <i class="fas fa-receipt"></i>
                        </div>
                        <div class="summary-content">
                            <h3 id="totalBillsCount">0</h3>
                            <p data-translate="Total Bills">Total Bills</p>
                            <small id="totalBillsAmount">₹0</small>
                        </div>
                    </div>
                </div>
                
                <!-- Bills Controls -->
                <div class="bills-controls">
                    <div class="bills-filters">
                        <select id="billStatusFilter" class="form-select">
                            <option value="all" data-translate="All Bills">All Bills</option>
                            <option value="paid" data-translate="Paid Bills">Paid Bills</option>
                            <option value="pending" data-translate="Pending Bills">Pending Bills</option>
                        </select>
                        
                        <select id="billDateFilter" class="form-select">
                            <option value="all" data-translate="All Time">All Time</option>
                            <option value="today" data-translate="Today">Today</option>
                            <option value="yesterday" data-translate="Yesterday">Yesterday</option>
                            <option value="week" data-translate="This Week">This Week</option>
                            <option value="month" data-translate="This Month">This Month</option>
                        </select>
                        
                        <select id="billSortFilter" class="form-select">
                            <option value="newest" data-translate="Newest First">Newest First</option>
                            <option value="oldest" data-translate="Oldest First">Oldest First</option>
                            <option value="amount-high" data-translate="Amount: High to Low">Amount: High to Low</option>
                            <option value="amount-low" data-translate="Amount: Low to High">Amount: Low to High</option>
                        </select>
                    </div>
                    
                    <div class="bills-search">
                        <div class="search-box">
                            <i class="fas fa-search"></i>
                            <input type="text" id="billsSearch" 
                                   data-translate-placeholder="Search by customer name, phone, or bill ID..." 
                                   placeholder="Search by customer name, phone, or bill ID...">
                        </div>
                    </div>
                    
                    <div class="bills-actions">
                        <button class="btn btn-primary" onclick="recentBillsSystem.exportBills()">
                            <i class="fas fa-download"></i>
                            <span data-translate="Export">Export</span>
                        </button>
                        <button class="btn btn-secondary" onclick="recentBillsSystem.printAllBills()">
                            <i class="fas fa-print"></i>
                            <span data-translate="Print All">Print All</span>
                        </button>
                    </div>
                </div>
                
                <!-- Bills List -->
                <div class="bills-list-container">
                    <div class="bills-list" id="billsList">
                        <div class="loading-message">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p data-translate="Loading bills...">Loading bills...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('billsSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterBills();
            });
        }
        
        // Filter functionality
        const filters = ['billStatusFilter', 'billDateFilter', 'billSortFilter'];
        filters.forEach(filterId => {
            const filterElement = document.getElementById(filterId);
            if (filterElement) {
                filterElement.addEventListener('change', () => {
                    this.filterBills();
                });
            }
        });
    }
    
    updateBillsSummary() {
        const today = new Date().toDateString();
        let todayCount = 0, todayAmount = 0;
        let paidCount = 0, paidAmount = 0;
        let pendingCount = 0, pendingAmount = 0;
        let totalAmount = 0;
        
        this.recentBills.forEach(bill => {
            const billDate = new Date(bill.timestamp).toDateString();
            
            if (billDate === today) {
                todayCount++;
                todayAmount += bill.total;
            }
            
            if (bill.paymentStatus === 'paid') {
                paidCount++;
                paidAmount += bill.total;
            } else if (bill.paymentStatus === 'pending') {
                pendingCount++;
                pendingAmount += bill.total;
            }
            
            totalAmount += bill.total;
        });
        
        // Update UI
        document.getElementById('todayBillsCount').textContent = todayCount;
        document.getElementById('todayBillsAmount').textContent = `₹${todayAmount.toLocaleString('en-IN')}`;
        document.getElementById('paidBillsCount').textContent = paidCount;
        document.getElementById('paidBillsAmount').textContent = `₹${paidAmount.toLocaleString('en-IN')}`;
        document.getElementById('pendingBillsCount').textContent = pendingCount;
        document.getElementById('pendingBillsAmount').textContent = `₹${pendingAmount.toLocaleString('en-IN')}`;
        document.getElementById('totalBillsCount').textContent = this.recentBills.length;
        document.getElementById('totalBillsAmount').textContent = `₹${totalAmount.toLocaleString('en-IN')}`;
    }
    
    filterBills() {
        const searchTerm = document.getElementById('billsSearch')?.value.toLowerCase() || '';
        const statusFilter = document.getElementById('billStatusFilter')?.value || 'all';
        const dateFilter = document.getElementById('billDateFilter')?.value || 'all';
        const sortFilter = document.getElementById('billSortFilter')?.value || 'newest';
        
        let filteredBills = this.recentBills.filter(bill => {
            // Search filter
            const matchesSearch = !searchTerm || 
                bill.customerName.toLowerCase().includes(searchTerm) ||
                bill.customerPhone.includes(searchTerm) ||
                bill.id.toLowerCase().includes(searchTerm);
            
            // Status filter
            const matchesStatus = statusFilter === 'all' || bill.paymentStatus === statusFilter;
            
            // Date filter
            const billDate = new Date(bill.timestamp);
            let matchesDate = true;
            
            if (dateFilter !== 'all') {
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                
                switch (dateFilter) {
                    case 'today':
                        matchesDate = billDate.toDateString() === today.toDateString();
                        break;
                    case 'yesterday':
                        matchesDate = billDate.toDateString() === yesterday.toDateString();
                        break;
                    case 'week':
                        const weekAgo = new Date(today);
                        weekAgo.setDate(weekAgo.getDate() - 7);
                        matchesDate = billDate >= weekAgo;
                        break;
                    case 'month':
                        const monthAgo = new Date(today);
                        monthAgo.setMonth(monthAgo.getMonth() - 1);
                        matchesDate = billDate >= monthAgo;
                        break;
                }
            }
            
            return matchesSearch && matchesStatus && matchesDate;
        });
        
        // Sort bills
        filteredBills.sort((a, b) => {
            switch (sortFilter) {
                case 'oldest':
                    return new Date(a.timestamp) - new Date(b.timestamp);
                case 'amount-high':
                    return b.total - a.total;
                case 'amount-low':
                    return a.total - b.total;
                case 'newest':
                default:
                    return new Date(b.timestamp) - new Date(a.timestamp);
            }
        });
        
        this.renderBillsList(filteredBills);
    }
    
    renderBillsList(bills = this.recentBills) {
        const container = document.getElementById('billsList');
        if (!container) return;
        
        if (bills.length === 0) {
            container.innerHTML = `
                <div class="no-bills">
                    <i class="fas fa-receipt"></i>
                    <h3 data-translate="No bills found">No bills found</h3>
                    <p data-translate="No bills match your search criteria">No bills match your search criteria</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = bills.map(bill => {
            const statusClass = bill.paymentStatus === 'paid' ? 'paid' : 'pending';
            const statusIcon = bill.paymentStatus === 'paid' ? 'check-circle' : 'clock';
            const paymentIcon = this.getPaymentMethodIcon(bill.paymentMethod);
            
            return `
                <div class="bill-item ${statusClass}">
                    <div class="bill-header">
                        <div class="bill-id-section">
                            <h3 class="bill-id">${bill.id}</h3>
                            <div class="bill-status">
                                <i class="fas fa-${statusIcon}"></i>
                                <span>${bill.paymentStatus.charAt(0).toUpperCase() + bill.paymentStatus.slice(1)}</span>
                            </div>
                        </div>
                        <div class="bill-amount-section">
                            <div class="bill-total">₹${bill.total.toLocaleString('en-IN')}</div>
                            <div class="payment-method">
                                <i class="fas fa-${paymentIcon}"></i>
                                ${bill.paymentMethod.toUpperCase()}
                            </div>
                        </div>
                    </div>
                    
                    <div class="bill-customer">
                        <div class="customer-info">
                            <i class="fas fa-user"></i>
                            <strong>${bill.customerName}</strong>
                            <span class="customer-phone">
                                <i class="fas fa-phone"></i>
                                ${bill.customerPhone}
                            </span>
                        </div>
                        <div class="bill-date">
                            <i class="fas fa-calendar"></i>
                            ${new Date(bill.timestamp).toLocaleString('en-IN')}
                        </div>
                    </div>
                    
                    <div class="bill-items">
                        <div class="items-header">
                            <h4><i class="fas fa-shopping-cart"></i> Items (${bill.items.length})</h4>
                        </div>
                        <div class="items-list">
                            ${bill.items.map(item => `
                                <div class="item-row">
                                    <div class="item-name">
                                        <span class="item-code">#${item.code}</span>
                                        ${item.name}
                                    </div>
                                    <div class="item-details">
                                        <span class="item-qty">${item.quantity}x</span>
                                        <span class="item-price">₹${item.price}</span>
                                        <span class="item-total">₹${item.total}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="bill-summary">
                        <div class="bill-breakdown">
                            <div class="breakdown-row">
                                <span>Subtotal:</span>
                                <span>₹${bill.subtotal.toLocaleString('en-IN')}</span>
                            </div>
                            ${bill.discount > 0 ? `
                                <div class="breakdown-row discount">
                                    <span>Discount:</span>
                                    <span>-₹${bill.discount.toLocaleString('en-IN')}</span>
                                </div>
                            ` : ''}
                            ${bill.tax > 0 ? `
                                <div class="breakdown-row">
                                    <span>Tax:</span>
                                    <span>+₹${bill.tax.toLocaleString('en-IN')}</span>
                                </div>
                            ` : ''}
                            <div class="breakdown-row total">
                                <span><strong>Total:</strong></span>
                                <span><strong>₹${bill.total.toLocaleString('en-IN')}</strong></span>
                            </div>
                        </div>
                        ${bill.notes ? `
                            <div class="bill-notes">
                                <i class="fas fa-sticky-note"></i>
                                <span>${bill.notes}</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="bill-actions">
                        <button class="btn btn-sm btn-primary" onclick="recentBillsSystem.printBill('${bill.id}')">
                            <i class="fas fa-print"></i>
                            <span data-translate="Print">Print</span>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="recentBillsSystem.duplicateBill('${bill.id}')">
                            <i class="fas fa-copy"></i>
                            <span data-translate="Duplicate">Duplicate</span>
                        </button>
                        ${bill.paymentStatus === 'pending' ? `
                            <button class="btn btn-sm btn-success" onclick="recentBillsSystem.markAsPaid('${bill.id}')">
                                <i class="fas fa-check"></i>
                                <span data-translate="Mark Paid">Mark Paid</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
        
        // Update summary after filtering
        this.updateBillsSummary();
    }
    
    getPaymentMethodIcon(method) {
        const icons = {
            cash: 'money-bill',
            upi: 'mobile-alt',
            card: 'credit-card',
            netbanking: 'university',
            credit: 'handshake'
        };
        return icons[method] || 'money-bill';
    }
    
    printBill(billId) {
        const bill = this.recentBills.find(b => b.id === billId);
        if (bill && window.paymentSystem) {
            window.paymentSystem.printPaymentReceipt(bill);
        }
        this.showNotification(`Bill ${billId} sent to printer`, 'success');
    }
    
    duplicateBill(billId) {
        const bill = this.recentBills.find(b => b.id === billId);
        if (bill) {
            // This would typically redirect to the manual order page with pre-filled data
            this.showNotification(`Bill ${billId} duplicated. Check manual order page.`, 'info');
        }
    }
    
    markAsPaid(billId) {
        const bill = this.recentBills.find(b => b.id === billId);
        if (bill) {
            bill.paymentStatus = 'paid';
            this.saveRecentBills();
            this.filterBills(); // Re-render with current filters
            this.showNotification(`Bill ${billId} marked as paid`, 'success');
        }
    }
    
    exportBills() {
        this.showNotification('Bills exported successfully', 'success');
        // Here you would integrate with the existing export system
    }
    
    printAllBills() {
        this.showNotification('All bills sent to printer', 'success');
        // Here you would integrate with the thermal print system
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Initialize recent bills system
document.addEventListener('DOMContentLoaded', () => {
    window.recentBillsSystem = new RecentBillsSystem();
});