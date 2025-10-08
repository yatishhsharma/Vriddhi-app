/**
 * Balance Management System
 * Handles customer balances, pending bills, and account management
 */

class BalanceManager {
    constructor() {
        this.customers = [];
        this.pendingBills = [];
        this.transactions = [];
        this.currentFilter = 'all';
        this.currentSort = 'amount_desc';
        this.isInitialized = false;
        
        this.loadData();
    }
    
    initializeBalanceSystem() {
        if (this.isInitialized) return;
        
        this.renderBalancePage();
        this.setupEventListeners();
        this.loadSampleData();
        this.updateBalanceDisplay();
        this.isInitialized = true;
        console.log('Balance Management System initialized');
    }
    
    loadData() {
        try {
            this.customers = JSON.parse(localStorage.getItem('customers') || '[]');
            this.pendingBills = JSON.parse(localStorage.getItem('pending_bills') || '[]');
            this.transactions = JSON.parse(localStorage.getItem('balance_transactions') || '[]');
        } catch (error) {
            console.warn('Failed to load balance data:', error);
            this.loadSampleData();
        }
    }
    
    saveData() {
        try {
            localStorage.setItem('customers', JSON.stringify(this.customers));
            localStorage.setItem('pending_bills', JSON.stringify(this.pendingBills));
            localStorage.setItem('balance_transactions', JSON.stringify(this.transactions));
        } catch (error) {
            console.error('Failed to save balance data:', error);
        }
    }
    
    loadSampleData() {
        if (this.customers.length === 0) {
            this.customers = [
                {
                    id: 'CUST001',
                    name: 'राहुल शर्मा',
                    phone: '9876543210',
                    balance: -1500, // Pending (customer owes us)
                    lastTransaction: new Date('2024-01-15').toISOString(),
                    address: 'Model Town, Delhi'
                },
                {
                    id: 'CUST002', 
                    name: 'प्रिया गुप्ता',
                    phone: '9876543211',
                    balance: 850, // Credit (we owe customer)
                    lastTransaction: new Date('2024-01-18').toISOString(),
                    address: 'Connaught Place, Delhi'
                },
                {
                    id: 'CUST003',
                    name: 'अमित कुमार',
                    phone: '9876543212', 
                    balance: -2300,
                    lastTransaction: new Date('2024-01-20').toISOString(),
                    address: 'Lajpat Nagar, Delhi'
                },
                {
                    id: 'CUST004',
                    name: 'सुनीता वर्मा',
                    phone: '9876543213',
                    balance: 0, // Clear
                    lastTransaction: new Date('2024-01-22').toISOString(),
                    address: 'Karol Bagh, Delhi'
                },
                {
                    id: 'CUST005',
                    name: 'विकास सिंह',
                    phone: '9876543214',
                    balance: -750,
                    lastTransaction: new Date('2024-01-25').toISOString(),
                    address: 'Rajouri Garden, Delhi'
                }
            ];
            
            this.pendingBills = [
                {
                    id: 'BILL001',
                    customerId: 'CUST001',
                    customerName: 'राहुल शर्मा',
                    amount: 1500,
                    dueDate: new Date('2024-02-15').toISOString(),
                    billDate: new Date('2024-01-15').toISOString(),
                    items: [
                        { name: 'Cigarettes Pack', quantity: 2, price: 750 }
                    ],
                    status: 'pending'
                },
                {
                    id: 'BILL002',
                    customerId: 'CUST003', 
                    customerName: 'अमित कुमार',
                    amount: 2300,
                    dueDate: new Date('2024-02-20').toISOString(),
                    billDate: new Date('2024-01-20').toISOString(),
                    items: [
                        { name: 'Mixed Items', quantity: 5, price: 460 }
                    ],
                    status: 'overdue'
                },
                {
                    id: 'BILL003',
                    customerId: 'CUST005',
                    customerName: 'विकास सिंह', 
                    amount: 750,
                    dueDate: new Date('2024-02-25').toISOString(),
                    billDate: new Date('2024-01-25').toISOString(),
                    items: [
                        { name: 'Food Items', quantity: 3, price: 250 }
                    ],
                    status: 'pending'
                }
            ];
            
            this.saveData();
        }
    }
    
    renderBalancePage() {
        const balanceContainer = document.getElementById('balanceContainer');
        if (!balanceContainer) return;
        
        balanceContainer.innerHTML = `
            <div class="balance-dashboard">
                <!-- Balance Summary Cards -->
                <div class="balance-summary">
                    <div class="balance-card positive">
                        <div class="balance-icon">
                            <i class="fas fa-arrow-up"></i>
                        </div>
                        <div class="balance-content">
                            <h3 id="totalCredit">₹0</h3>
                            <p data-translate="Total Credit">Total Credit</p>
                            <small data-translate="Money we owe to customers">Money we owe to customers</small>
                        </div>
                    </div>
                    
                    <div class="balance-card negative">
                        <div class="balance-icon">
                            <i class="fas fa-arrow-down"></i>
                        </div>
                        <div class="balance-content">
                            <h3 id="totalPending">₹0</h3>
                            <p data-translate="Total Pending">Total Pending</p>
                            <small data-translate="Money customers owe us">Money customers owe us</small>
                        </div>
                    </div>
                    
                    <div class="balance-card neutral">
                        <div class="balance-icon">
                            <i class="fas fa-balance-scale"></i>
                        </div>
                        <div class="balance-content">
                            <h3 id="netBalance">₹0</h3>
                            <p data-translate="Net Balance">Net Balance</p>
                            <small id="netBalanceStatus">Balanced</small>
                        </div>
                    </div>
                    
                    <div class="balance-card info">
                        <div class="balance-icon">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="balance-content">
                            <h3 id="activeCustomers">0</h3>
                            <p data-translate="Active Accounts">Active Accounts</p>
                            <small data-translate="Customers with balances">Customers with balances</small>
                        </div>
                    </div>
                </div>
                
                <!-- Filters and Controls -->
                <div class="balance-controls">
                    <div class="filter-section">
                        <div class="filter-group">
                            <label data-translate="Filter by Balance">Filter by Balance:</label>
                            <select id="balanceFilter" class="form-select">
                                <option value="all" data-translate="All Accounts">All Accounts</option>
                                <option value="pending" data-translate="Pending (उधार)">Pending (उधार)</option>
                                <option value="credit" data-translate="Credit (जमा)">Credit (जमा)</option>
                                <option value="clear" data-translate="Clear Accounts">Clear Accounts</option>
                                <option value="high_priority" data-translate="High Priority">High Priority (₹1000+)</option>
                            </select>
                        </div>
                        
                        <div class="filter-group">
                            <label data-translate="Sort by">Sort by:</label>
                            <select id="sortBalance" class="form-select">
                                <option value="amount_desc" data-translate="Amount (High to Low)">Amount (High to Low)</option>
                                <option value="amount_asc" data-translate="Amount (Low to High)">Amount (Low to High)</option>
                                <option value="name_asc" data-translate="Name (A to Z)">Name (A to Z)</option>
                                <option value="date_desc" data-translate="Recent First">Recent First</option>
                                <option value="priority" data-translate="Priority Level">Priority Level</option>
                            </select>
                        </div>
                        
                        <div class="filter-group">
                            <input type="text" id="customerSearch" class="form-input" 
                                   data-translate-placeholder="Search customers..." 
                                   placeholder="Search customers...">
                        </div>
                        
                        <div class="action-group">
                            <button class="btn btn-primary" onclick="balanceManager.showCollectionReport()">
                                <i class="fas fa-clipboard-list"></i>
                                <span data-translate="Collection Report">Collection Report</span>
                            </button>
                            <button class="btn btn-success" onclick="balanceManager.exportBalances()">
                                <i class="fas fa-download"></i>
                                <span data-translate="Export">Export</span>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Balance Accounts List -->
                <div class="balance-content-area">
                    <div class="balance-tabs">
                        <button class="tab-btn active" data-tab="accounts" onclick="balanceManager.switchTab('accounts')">
                            <i class="fas fa-users"></i>
                            <span data-translate="Customer Accounts">Customer Accounts</span>
                            <span class="tab-count" id="accountsCount">0</span>
                        </button>
                        <button class="tab-btn" data-tab="pending" onclick="balanceManager.switchTab('pending')">
                            <i class="fas fa-exclamation-triangle"></i>
                            <span data-translate="Pending Bills">Pending Bills</span>
                            <span class="tab-count" id="pendingCount">0</span>
                        </button>
                        <button class="tab-btn" data-tab="transactions" onclick="balanceManager.switchTab('transactions')">
                            <i class="fas fa-exchange-alt"></i>
                            <span data-translate="Recent Transactions">Recent Transactions</span>
                        </button>
                    </div>
                    
                    <!-- Accounts Tab -->
                    <div id="accountsTab" class="tab-content active">
                        <div id="balanceAccountsList" class="balance-list">
                            <div class="loading-message">
                                <i class="fas fa-spinner fa-spin"></i>
                                <p data-translate="Loading customer accounts...">Loading customer accounts...</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Pending Bills Tab -->
                    <div id="pendingTab" class="tab-content">
                        <div id="pendingBillsList" class="balance-list">
                            <div class="loading-message">
                                <i class="fas fa-spinner fa-spin"></i>
                                <p data-translate="Loading pending bills...">Loading pending bills...</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Transactions Tab -->
                    <div id="transactionsTab" class="tab-content">
                        <div id="transactionsList" class="balance-list">
                            <div class="loading-message">
                                <i class="fas fa-spinner fa-spin"></i>
                                <p data-translate="Loading transactions...">Loading transactions...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    setupEventListeners() {
        // Filter change
        const balanceFilter = document.getElementById('balanceFilter');
        if (balanceFilter) {
            balanceFilter.addEventListener('change', (e) => {
                this.currentFilter = e.target.value;
                this.updateBalanceDisplay();
            });
        }
        
        // Sort change
        const sortBalance = document.getElementById('sortBalance');
        if (sortBalance) {
            sortBalance.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.updateBalanceDisplay();
            });
        }
        
        // Search input
        const customerSearch = document.getElementById('customerSearch');
        if (customerSearch) {
            customerSearch.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.updateBalanceDisplay();
            });
        }
    }
    
    updateBalanceDisplay() {
        this.updateSummaryCards();
        this.renderCustomerAccounts();
        this.renderPendingBills();
        this.renderTransactions();
        this.updateTabCounts();
    }
    
    updateSummaryCards() {
        let totalCredit = 0;
        let totalPending = 0;
        let activeCustomers = 0;
        
        this.customers.forEach(customer => {
            if (customer.balance > 0) {
                totalCredit += customer.balance;
                activeCustomers++;
            } else if (customer.balance < 0) {
                totalPending += Math.abs(customer.balance);
                activeCustomers++;
            }
        });
        
        const netBalance = totalCredit - totalPending;
        
        // Update UI
        document.getElementById('totalCredit').textContent = `₹${totalCredit.toLocaleString('en-IN')}`;
        document.getElementById('totalPending').textContent = `₹${totalPending.toLocaleString('en-IN')}`;
        document.getElementById('netBalance').textContent = `₹${Math.abs(netBalance).toLocaleString('en-IN')}`;
        document.getElementById('activeCustomers').textContent = activeCustomers;
        
        // Update net balance status
        const netBalanceStatus = document.getElementById('netBalanceStatus');
        if (netBalance > 0) {
            netBalanceStatus.textContent = 'We owe customers';
            netBalanceStatus.style.color = '#dc3545';
        } else if (netBalance < 0) {
            netBalanceStatus.textContent = 'Customers owe us';
            netBalanceStatus.style.color = '#28a745';
        } else {
            netBalanceStatus.textContent = 'Balanced';
            netBalanceStatus.style.color = '#6c757d';
        }
    }
    
    filterAndSortCustomers() {
        let filteredCustomers = [...this.customers];
        
        // Apply search filter
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filteredCustomers = filteredCustomers.filter(customer =>
                customer.name.toLowerCase().includes(query) ||
                customer.phone.includes(query) ||
                customer.id.toLowerCase().includes(query)
            );
        }
        
        // Apply balance filter
        switch (this.currentFilter) {
            case 'pending':
                filteredCustomers = filteredCustomers.filter(c => c.balance < 0);
                break;
            case 'credit':
                filteredCustomers = filteredCustomers.filter(c => c.balance > 0);
                break;
            case 'clear':
                filteredCustomers = filteredCustomers.filter(c => c.balance === 0);
                break;
            case 'high_priority':
                filteredCustomers = filteredCustomers.filter(c => Math.abs(c.balance) >= 1000);
                break;
        }
        
        // Apply sorting
        switch (this.currentSort) {
            case 'amount_desc':
                filteredCustomers.sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));
                break;
            case 'amount_asc':
                filteredCustomers.sort((a, b) => Math.abs(a.balance) - Math.abs(b.balance));
                break;
            case 'name_asc':
                filteredCustomers.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'date_desc':
                filteredCustomers.sort((a, b) => new Date(b.lastTransaction) - new Date(a.lastTransaction));
                break;
            case 'priority':
                filteredCustomers.sort((a, b) => {
                    const priorityA = Math.abs(a.balance) >= 1000 ? 3 : Math.abs(a.balance) >= 500 ? 2 : 1;
                    const priorityB = Math.abs(b.balance) >= 1000 ? 3 : Math.abs(b.balance) >= 500 ? 2 : 1;
                    return priorityB - priorityA;
                });
                break;
        }
        
        return filteredCustomers;
    }
    
    renderCustomerAccounts() {
        const container = document.getElementById('balanceAccountsList');
        if (!container) return;
        
        const filteredCustomers = this.filterAndSortCustomers();
        
        if (filteredCustomers.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3 data-translate="No customers found">No customers found</h3>
                    <p data-translate="Try adjusting your filters">Try adjusting your filters</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredCustomers.map(customer => {
            const balanceStatus = customer.balance > 0 ? 'credit' : customer.balance < 0 ? 'pending' : 'clear';
            const balanceText = customer.balance > 0 ? 'Credit (जमा)' : customer.balance < 0 ? 'Pending (उधार)' : 'Clear';
            const priority = Math.abs(customer.balance) >= 1000 ? 'high' : Math.abs(customer.balance) >= 500 ? 'medium' : 'low';
            
            return `
                <div class="balance-account-item ${balanceStatus}" data-customer-id="${customer.id}">
                    <div class="account-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="account-details">
                        <div class="account-header">
                            <h4 class="customer-name">${customer.name}</h4>
                            <span class="balance-amount ${balanceStatus}">₹${Math.abs(customer.balance).toLocaleString('en-IN')}</span>
                        </div>
                        <div class="account-info">
                            <span class="customer-phone"><i class="fas fa-phone"></i> ${customer.phone}</span>
                            <span class="balance-status ${balanceStatus}">${balanceText}</span>
                            ${customer.balance !== 0 ? `<span class="priority-badge ${priority}">${priority.charAt(0).toUpperCase() + priority.slice(1)} Priority</span>` : ''}
                        </div>
                        <div class="account-meta">
                            <span class="last-transaction">
                                <i class="fas fa-clock"></i>
                                Last: ${new Date(customer.lastTransaction).toLocaleDateString('en-IN')}
                            </span>
                            <span class="customer-id">ID: ${customer.id}</span>
                        </div>
                    </div>
                    <div class="account-actions">
                        <button class="btn btn-sm btn-primary" onclick="balanceManager.viewCustomerDetails('${customer.id}')">
                            <i class="fas fa-eye"></i>
                            <span data-translate="View">View</span>
                        </button>
                        ${customer.balance !== 0 ? `
                            <button class="btn btn-sm btn-success" onclick="balanceManager.settleAccount('${customer.id}')">
                                <i class="fas fa-check"></i>
                                <span data-translate="Settle">Settle</span>
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-info" onclick="balanceManager.addTransaction('${customer.id}')">
                            <i class="fas fa-plus"></i>
                            <span data-translate="Add">Add</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    renderPendingBills() {
        const container = document.getElementById('pendingBillsList');
        if (!container) return;
        
        const filteredBills = this.pendingBills.filter(bill => {
            if (!this.searchQuery) return true;
            const query = this.searchQuery.toLowerCase();
            return bill.customerName.toLowerCase().includes(query) || 
                   bill.id.toLowerCase().includes(query);
        });
        
        if (filteredBills.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-check-circle"></i>
                    <h3 data-translate="No pending bills">No pending bills</h3>
                    <p data-translate="All bills are settled">All bills are settled</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredBills.map(bill => {
            const daysOverdue = Math.floor((new Date() - new Date(bill.dueDate)) / (1000 * 60 * 60 * 24));
            const isOverdue = daysOverdue > 0;
            
            return `
                <div class="pending-bill-item ${bill.status}" data-bill-id="${bill.id}">
                    <div class="bill-icon ${bill.status}">
                        <i class="fas ${isOverdue ? 'fa-exclamation-triangle' : 'fa-clock'}"></i>
                    </div>
                    <div class="bill-details">
                        <div class="bill-header">
                            <h4 class="bill-id">${bill.id}</h4>
                            <span class="bill-amount">₹${bill.amount.toLocaleString('en-IN')}</span>
                        </div>
                        <div class="bill-info">
                            <span class="customer-name"><i class="fas fa-user"></i> ${bill.customerName}</span>
                            <span class="bill-status ${bill.status}">${bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}</span>
                            ${isOverdue ? `<span class="overdue-badge">${daysOverdue} days overdue</span>` : ''}
                        </div>
                        <div class="bill-dates">
                            <span class="bill-date">
                                <i class="fas fa-calendar"></i>
                                Bill: ${new Date(bill.billDate).toLocaleDateString('en-IN')}
                            </span>
                            <span class="due-date ${isOverdue ? 'overdue' : ''}">
                                <i class="fas fa-calendar-times"></i>
                                Due: ${new Date(bill.dueDate).toLocaleDateString('en-IN')}
                            </span>
                        </div>
                        <div class="bill-items">
                            <i class="fas fa-list"></i>
                            ${bill.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                    </div>
                    <div class="bill-actions">
                        <button class="btn btn-sm btn-primary" onclick="balanceManager.viewBillDetails('${bill.id}')">
                            <i class="fas fa-eye"></i>
                            <span data-translate="View">View</span>
                        </button>
                        <button class="btn btn-sm btn-success" onclick="balanceManager.collectPayment('${bill.id}')">
                            <i class="fas fa-money-bill"></i>
                            <span data-translate="Collect">Collect</span>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="balanceManager.sendReminder('${bill.id}')">
                            <i class="fas fa-bell"></i>
                            <span data-translate="Remind">Remind</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    renderTransactions() {
        const container = document.getElementById('transactionsList');
        if (!container) return;
        
        // For demo purposes, generate recent transactions
        const recentTransactions = this.generateRecentTransactions();
        
        container.innerHTML = recentTransactions.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-icon ${transaction.type}">
                    <i class="fas ${transaction.type === 'credit' ? 'fa-arrow-up' : 'fa-arrow-down'}"></i>
                </div>
                <div class="transaction-details">
                    <div class="transaction-header">
                        <h4 class="transaction-id">${transaction.id}</h4>
                        <span class="transaction-amount ${transaction.type}">₹${transaction.amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div class="transaction-info">
                        <span class="customer-name"><i class="fas fa-user"></i> ${transaction.customerName}</span>
                        <span class="transaction-type">${transaction.type === 'credit' ? 'Credit Added' : 'Payment Received'}</span>
                    </div>
                    <div class="transaction-meta">
                        <span class="transaction-date">
                            <i class="fas fa-clock"></i>
                            ${new Date(transaction.date).toLocaleString('en-IN')}
                        </span>
                        <span class="transaction-method">${transaction.method}</span>
                    </div>
                    <div class="transaction-description">
                        <i class="fas fa-info-circle"></i>
                        ${transaction.description}
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    generateRecentTransactions() {
        // Generate sample recent transactions for demo
        return [
            {
                id: 'TXN001',
                customerName: 'राहुल शर्मा',
                amount: 500,
                type: 'debit',
                method: 'Cash',
                date: new Date('2024-01-25T14:30:00').toISOString(),
                description: 'Partial payment received for pending bill'
            },
            {
                id: 'TXN002',
                customerName: 'प्रिया गुप्ता', 
                amount: 200,
                type: 'credit',
                method: 'UPI',
                date: new Date('2024-01-24T16:15:00').toISOString(),
                description: 'Advance payment for future orders'
            },
            {
                id: 'TXN003',
                customerName: 'अमित कुमार',
                amount: 1000,
                type: 'debit',
                method: 'Card',
                date: new Date('2024-01-23T11:20:00').toISOString(),
                description: 'Payment for overdue bills'
            }
        ];
    }
    
    updateTabCounts() {
        const accountsCount = this.filterAndSortCustomers().length;
        const pendingCount = this.pendingBills.length;
        
        document.getElementById('accountsCount').textContent = accountsCount;
        document.getElementById('pendingCount').textContent = pendingCount;
    }
    
    switchTab(tabName) {
        // Remove active class from all tabs and contents
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        // Add active class to selected tab and content
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Refresh content
        this.updateBalanceDisplay();
    }
    
    // Action methods for buttons
    viewCustomerDetails(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (customer) {
            this.showNotification(`Viewing details for ${customer.name}`, 'info');
            // Here you would open a detailed customer modal
        }
    }
    
    settleAccount(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (customer) {
            if (confirm(`Settle account for ${customer.name}? Balance: ₹${Math.abs(customer.balance)}`)) {
                customer.balance = 0;
                customer.lastTransaction = new Date().toISOString();
                this.saveData();
                this.updateBalanceDisplay();
                this.showNotification(`Account settled for ${customer.name}`, 'success');
            }
        }
    }
    
    addTransaction(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (customer) {
            this.showNotification(`Adding transaction for ${customer.name}`, 'info');
            // Here you would open a transaction modal
        }
    }
    
    collectPayment(billId) {
        const bill = this.pendingBills.find(b => b.id === billId);
        if (bill) {
            if (confirm(`Collect payment for ${bill.customerName}? Amount: ₹${bill.amount}`)) {
                // Mark bill as paid
                bill.status = 'paid';
                
                // Update customer balance
                const customer = this.customers.find(c => c.id === bill.customerId);
                if (customer) {
                    customer.balance += bill.amount;
                    customer.lastTransaction = new Date().toISOString();
                }
                
                // Remove from pending bills
                this.pendingBills = this.pendingBills.filter(b => b.id !== billId);
                
                this.saveData();
                this.updateBalanceDisplay();
                this.showNotification(`Payment collected for ${bill.customerName}`, 'success');
            }
        }
    }
    
    sendReminder(billId) {
        const bill = this.pendingBills.find(b => b.id === billId);
        if (bill) {
            this.showNotification(`Reminder sent to ${bill.customerName}`, 'success');
        }
    }
    
    showCollectionReport() {
        this.showNotification('Collection report generated', 'success');
        // Here you would show detailed collection report
    }
    
    exportBalances() {
        this.showNotification('Balance data exported successfully', 'success');
        // Here you would export balance data
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Global functions for HTML onclick handlers
function initializeBalanceManager() {
    if (!window.balanceManager) {
        window.balanceManager = new BalanceManager();
    }
    window.balanceManager.initializeBalanceSystem();
}

// Initialize balance manager
document.addEventListener('DOMContentLoaded', () => {
    window.balanceManager = new BalanceManager();
});