/**
 * Customer Management System
 * Handles customer accounts, balance (khata) management, and customer data
 */

class CustomerManagement {
    constructor() {
        this.customers = new Map();
        this.transactions = [];
        this.init();
    }
    
    init() {
        this.loadCustomerData();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Customer search
        document.addEventListener('input', (e) => {
            if (e.target.id === 'customerSearch') {
                this.searchCustomers(e.target.value);
            }
        });
        
        // Add customer button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'addCustomerBtn') {
                this.showAddCustomerModal();
            }
        });
    }
    
    loadCustomerData() {
        // Load from localStorage or initialize with sample data
        const savedCustomers = localStorage.getItem('pos_customers');
        const savedTransactions = localStorage.getItem('pos_transactions');
        
        if (savedCustomers) {
            const customerArray = JSON.parse(savedCustomers);
            customerArray.forEach(customer => {
                this.customers.set(customer.id, customer);
            });
        } else {
            // Initialize with sample customers
            this.createSampleCustomers();
        }
        
        if (savedTransactions) {
            this.transactions = JSON.parse(savedTransactions);
        }
        
        this.renderCustomersList();
        this.updateBalancesSummary();
    }
    
    createSampleCustomers() {
        const sampleCustomers = [
            {
                id: 1,
                name: 'राजेश कुमार',
                phone: '9876543210',
                address: 'मुख्य बाज़ार, शहर',
                balance: 0,
                totalPurchases: 1250.00,
                lastVisit: new Date().toISOString(),
                created: new Date().toISOString()
            },
            {
                id: 2,
                name: 'सुनीता शर्मा',
                phone: '8765432109',
                address: 'नेहरू नगर',
                balance: -150.00, // Negative means customer owes money
                totalPurchases: 850.00,
                lastVisit: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                created: new Date(Date.now() - 2592000000).toISOString() // 30 days ago
            },
            {
                id: 3,
                name: 'मोहन लाल',
                phone: '7654321098',
                address: 'गांधी चौक',
                balance: 50.00, // Positive means advance payment
                totalPurchases: 2100.00,
                lastVisit: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                created: new Date(Date.now() - 5184000000).toISOString() // 60 days ago
            }
        ];
        
        sampleCustomers.forEach(customer => {
            this.customers.set(customer.id, customer);
        });
        
        this.saveCustomerData();
    }
    
    saveCustomerData() {
        const customerArray = Array.from(this.customers.values());
        localStorage.setItem('pos_customers', JSON.stringify(customerArray));
        localStorage.setItem('pos_transactions', JSON.stringify(this.transactions));
    }
    
    addCustomer(customerData) {
        const id = Date.now();
        const customer = {
            id: id,
            name: customerData.name,
            phone: customerData.phone || '',
            address: customerData.address || '',
            balance: 0,
            totalPurchases: 0,
            lastVisit: new Date().toISOString(),
            created: new Date().toISOString()
        };
        
        this.customers.set(id, customer);
        this.saveCustomerData();
        this.renderCustomersList();
        
        return customer;
    }
    
    updateCustomerBalance(customerId, amount, description = '') {
        const customer = this.customers.get(customerId);
        if (!customer) return false;
        
        const oldBalance = customer.balance;
        customer.balance += amount;
        customer.lastVisit = new Date().toISOString();
        
        // Record transaction
        const transaction = {
            id: Date.now(),
            customerId: customerId,
            customerName: customer.name,
            type: amount > 0 ? 'credit' : 'debit',
            amount: Math.abs(amount),
            balance: customer.balance,
            description: description,
            timestamp: new Date().toISOString()
        };
        
        this.transactions.unshift(transaction);
        
        // Keep only last 1000 transactions
        if (this.transactions.length > 1000) {
            this.transactions = this.transactions.slice(0, 1000);
        }
        
        this.saveCustomerData();
        this.renderCustomersList();
        this.updateBalancesSummary();
        
        return {
            success: true,
            oldBalance: oldBalance,
            newBalance: customer.balance,
            transaction: transaction
        };
    }
    
    processCustomerOrder(customerId, orderData) {
        const customer = this.customers.get(customerId);
        if (!customer) return false;
        
        customer.totalPurchases += orderData.totalAmount;
        customer.lastVisit = new Date().toISOString();
        
        // Handle payment
        if (orderData.paymentMethod === 'Balance') {
            // Deduct from customer balance (add negative amount)
            this.updateCustomerBalance(
                customerId, 
                -orderData.totalAmount, 
                `Order: ${orderData.orders.map(item => `${item.quantity}x ${item.name}`).join(', ')}`
            );
        } else if (orderData.paymentStatus === 'Pending') {
            // Add to pending balance
            this.updateCustomerBalance(
                customerId, 
                -orderData.totalAmount, 
                `Pending payment - Order: ${orderData.orders.map(item => `${item.quantity}x ${item.name}`).join(', ')}`
            );
        }
        
        this.saveCustomerData();
        return true;
    }
    
    searchCustomers(query) {
        const results = [];
        const searchTerm = query.toLowerCase();
        
        this.customers.forEach(customer => {
            if (customer.name.toLowerCase().includes(searchTerm) ||
                customer.phone.includes(searchTerm) ||
                customer.address.toLowerCase().includes(searchTerm)) {
                results.push(customer);
            }
        });
        
        this.renderCustomersList(results);
        return results;
    }
    
    renderCustomersList(customersToShow = null) {
        const customersList = document.getElementById('customersList');
        if (!customersList) return;
        
        const customers = customersToShow || Array.from(this.customers.values());
        customers.sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit));
        
        if (customers.length === 0) {
            customersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <p>No customers found</p>
                    <button class="btn btn-primary" onclick="customerManager.showAddCustomerModal()">
                        <i class="fas fa-plus"></i> Add First Customer
                    </button>
                </div>
            `;
            return;
        }
        
        customersList.innerHTML = customers.map(customer => `
            <div class="customer-card" data-customer-id="${customer.id}">
                <div class="customer-header">
                    <h4>${customer.name}</h4>
                    <span class="customer-balance ${customer.balance < 0 ? 'negative' : customer.balance > 0 ? 'positive' : 'zero'}">
                        ₹${Math.abs(customer.balance).toFixed(2)}
                        ${customer.balance < 0 ? '(उधार)' : customer.balance > 0 ? '(जमा)' : ''}
                    </span>
                </div>
                <div class="customer-details">
                    ${customer.phone ? `<p><i class="fas fa-phone"></i> ${customer.phone}</p>` : ''}
                    ${customer.address ? `<p><i class="fas fa-map-marker-alt"></i> ${customer.address}</p>` : ''}
                    <p><i class="fas fa-shopping-cart"></i> Total: ₹${customer.totalPurchases.toFixed(2)}</p>
                    <p><i class="fas fa-clock"></i> Last visit: ${this.formatDate(customer.lastVisit)}</p>
                </div>
                <div class="customer-actions">
                    <button class="btn btn-sm btn-primary" onclick="customerManager.showTransactionModal(${customer.id})">
                        <i class="fas fa-exchange-alt"></i> Transaction
                    </button>
                    <button class="btn btn-sm btn-info" onclick="customerManager.viewCustomerHistory(${customer.id})">
                        <i class="fas fa-history"></i> History
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="customerManager.editCustomer(${customer.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    updateBalancesSummary() {
        const totalCustomers = this.customers.size;
        const totalCredit = Array.from(this.customers.values())
            .filter(c => c.balance > 0)
            .reduce((sum, c) => sum + c.balance, 0);
        const totalDebit = Array.from(this.customers.values())
            .filter(c => c.balance < 0)
            .reduce((sum, c) => sum + Math.abs(c.balance), 0);
        
        // Update UI elements if they exist
        const elements = {
            totalCustomersCount: totalCustomers,
            totalCreditAmount: `₹${totalCredit.toFixed(2)}`,
            totalDebitAmount: `₹${totalDebit.toFixed(2)}`,
            netBalance: `₹${(totalCredit - totalDebit).toFixed(2)}`
        };
        
        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });
    }
    
    showAddCustomerModal() {
        // This would show a modal to add new customer
        const name = prompt('Customer Name (नाम):');
        if (!name) return;
        
        const phone = prompt('Phone Number (optional):') || '';
        const address = prompt('Address (optional):') || '';
        
        const customer = this.addCustomer({
            name: name,
            phone: phone,
            address: address
        });
        
        this.showNotification(`Customer ${customer.name} added successfully!`, 'success');
    }
    
    showTransactionModal(customerId) {
        const customer = this.customers.get(customerId);
        if (!customer) return;
        
        const amount = parseFloat(prompt(`Transaction for ${customer.name}:\nEnter amount (positive for payment received, negative for new credit):`));
        if (isNaN(amount)) return;
        
        const description = prompt('Description (optional):') || '';
        
        const result = this.updateCustomerBalance(customerId, amount, description);
        
        if (result.success) {
            const message = amount > 0 
                ? `Payment of ₹${amount} received from ${customer.name}`
                : `Credit of ₹${Math.abs(amount)} added for ${customer.name}`;
            this.showNotification(message, 'success');
        }
    }
    
    viewCustomerHistory(customerId) {
        const customer = this.customers.get(customerId);
        if (!customer) return;
        
        const customerTransactions = this.transactions.filter(t => t.customerId === customerId);
        
        // This would open a modal with transaction history
        console.log(`Transaction history for ${customer.name}:`, customerTransactions);
        this.showNotification(`Showing history for ${customer.name}`, 'info');
    }
    
    editCustomer(customerId) {
        const customer = this.customers.get(customerId);
        if (!customer) return;
        
        const name = prompt('Customer Name:', customer.name);
        if (!name) return;
        
        const phone = prompt('Phone Number:', customer.phone) || '';
        const address = prompt('Address:', customer.address) || '';
        
        customer.name = name;
        customer.phone = phone;
        customer.address = address;
        
        this.saveCustomerData();
        this.renderCustomersList();
        this.showNotification(`Customer ${customer.name} updated successfully!`, 'success');
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString('en-IN');
        }
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
    
    // Export customer data
    exportCustomerData() {
        const data = {
            customers: Array.from(this.customers.values()),
            transactions: this.transactions,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `customers_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Customer data exported successfully', 'success');
    }
    
    // Get customer by name for order processing
    getCustomerByName(name) {
        const searchName = name.toLowerCase().trim();
        for (let customer of this.customers.values()) {
            if (customer.name.toLowerCase().includes(searchName)) {
                return customer;
            }
        }
        return null;
    }
    
    // Get or create customer for orders
    getOrCreateCustomer(name) {
        let customer = this.getCustomerByName(name);
        
        if (!customer) {
            customer = this.addCustomer({
                name: name,
                phone: '',
                address: ''
            });
        }
        
        return customer;
    }
    
    // Enhanced Daily Balance Management
    getDailyBalance(customerId, date = null) {
        const targetDate = date || new Date().toISOString().split('T')[0];
        const customer = this.customers.get(customerId);
        if (!customer) return null;
        
        // Get all transactions for the date
        const dayTransactions = this.transactions.filter(t => 
            t.customerId === customerId && 
            new Date(t.timestamp).toISOString().split('T')[0] === targetDate
        );
        
        return {
            customer: customer,
            date: targetDate,
            transactions: dayTransactions,
            dayStartBalance: this.calculateDayStartBalance(customerId, targetDate),
            dayEndBalance: customer.balance,
            totalCredit: dayTransactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0),
            totalDebit: dayTransactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0),
            transactionCount: dayTransactions.length
        };
    }
    
    calculateDayStartBalance(customerId, date) {
        const customer = this.customers.get(customerId);
        if (!customer) return 0;
        
        // Calculate balance at start of day by working backwards from current balance
        const todayTransactions = this.transactions.filter(t => 
            t.customerId === customerId && 
            new Date(t.timestamp).toISOString().split('T')[0] === date
        );
        
        let dayStartBalance = customer.balance;
        todayTransactions.forEach(transaction => {
            if (transaction.type === 'credit') {
                dayStartBalance -= transaction.amount;
            } else {
                dayStartBalance += transaction.amount;
            }
        });
        
        return dayStartBalance;
    }
    
    // Get customer balance summary for a date range
    getBalanceSummary(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        const summary = {
            totalCustomers: this.customers.size,
            activeCustomers: 0,
            totalCreditBalance: 0,
            totalDebitBalance: 0,
            totalTransactions: 0,
            totalTransactionAmount: 0,
            customerBalances: []
        };
        
        this.customers.forEach((customer, customerId) => {
            const customerTransactions = this.transactions.filter(t => {
                const transactionDate = new Date(t.timestamp);
                return t.customerId === customerId && transactionDate >= start && transactionDate <= end;
            });
            
            if (customerTransactions.length > 0) {
                summary.activeCustomers++;
            }
            
            if (customer.balance > 0) {
                summary.totalCreditBalance += customer.balance;
            } else if (customer.balance < 0) {
                summary.totalDebitBalance += Math.abs(customer.balance);
            }
            
            summary.totalTransactions += customerTransactions.length;
            summary.totalTransactionAmount += customerTransactions.reduce((sum, t) => sum + t.amount, 0);
            
            summary.customerBalances.push({
                id: customerId,
                name: customer.name,
                balance: customer.balance,
                transactionCount: customerTransactions.length,
                lastTransaction: customerTransactions.length > 0 ? 
                    customerTransactions[0].timestamp : customer.created
            });
        });
        
        // Sort by balance (highest debt first, then highest credit)
        summary.customerBalances.sort((a, b) => a.balance - b.balance);
        
        return summary;
    }
    
    // Get top customers by transaction volume
    getTopCustomers(limit = 10, dateRange = null) {
        let transactions = this.transactions;
        
        if (dateRange) {
            const start = new Date(dateRange.start);
            const end = new Date(dateRange.end);
            transactions = transactions.filter(t => {
                const date = new Date(t.timestamp);
                return date >= start && date <= end;
            });
        }
        
        const customerStats = {};
        
        // Calculate stats for each customer
        transactions.forEach(transaction => {
            if (!customerStats[transaction.customerId]) {
                const customer = this.customers.get(transaction.customerId);
                customerStats[transaction.customerId] = {
                    customer: customer,
                    totalTransactions: 0,
                    totalAmount: 0,
                    creditTransactions: 0,
                    debitTransactions: 0
                };
            }
            
            const stats = customerStats[transaction.customerId];
            stats.totalTransactions++;
            stats.totalAmount += transaction.amount;
            
            if (transaction.type === 'credit') {
                stats.creditTransactions++;
            } else {
                stats.debitTransactions++;
            }
        });
        
        // Convert to array and sort by total amount
        return Object.values(customerStats)
            .sort((a, b) => b.totalAmount - a.totalAmount)
            .slice(0, limit);
    }
    
    // Generate daily report
    generateDailyReport(date = null) {
        const targetDate = date || new Date().toISOString().split('T')[0];
        const report = {
            date: targetDate,
            summary: this.getBalanceSummary(targetDate, targetDate),
            customers: [],
            totalDayCredits: 0,
            totalDayDebits: 0,
            newCustomers: 0
        };
        
        // Get daily data for each customer
        this.customers.forEach((customer, customerId) => {
            const dailyBalance = this.getDailyBalance(customerId, targetDate);
            if (dailyBalance.transactionCount > 0 || customer.created.split('T')[0] === targetDate) {
                report.customers.push(dailyBalance);
                report.totalDayCredits += dailyBalance.totalCredit;
                report.totalDayDebits += dailyBalance.totalDebit;
                
                if (customer.created.split('T')[0] === targetDate) {
                    report.newCustomers++;
                }
            }
        });
        
        // Sort customers by transaction amount
        report.customers.sort((a, b) => 
            (b.totalCredit + b.totalDebit) - (a.totalCredit + a.totalDebit)
        );
        
        return report;
    }
    
    // Render daily balance report
    renderDailyReport(date = null) {
        const report = this.generateDailyReport(date);
        const container = document.getElementById('dailyReportContainer');
        
        if (!container) return;
        
        const reportHTML = `
            <div class="daily-report">
                <div class="report-header">
                    <h3>📅 Daily Balance Report - ${new Date(report.date).toLocaleDateString('en-IN')}</h3>
                    <div class="report-summary">
                        <div class="summary-card">
                            <h4>दिन का कुल जमा (Total Credits)</h4>
                            <div class="amount positive">₹${report.totalDayCredits.toFixed(2)}</div>
                        </div>
                        <div class="summary-card">
                            <h4>दिन का कुल उधार (Total Debits)</h4>
                            <div class="amount negative">₹${report.totalDayDebits.toFixed(2)}</div>
                        </div>
                        <div class="summary-card">
                            <h4>नए ग्राहक (New Customers)</h4>
                            <div class="count">${report.newCustomers}</div>
                        </div>
                        <div class="summary-card">
                            <h4>सक्रिय ग्राहक (Active)</h4>
                            <div class="count">${report.customers.length}</div>
                        </div>
                    </div>
                </div>
                
                <div class="customer-day-activity">
                    <h4>Customer Activity Details</h4>
                    ${report.customers.length === 0 ? 
                        '<p class="no-activity">No customer activity for this date</p>' :
                        report.customers.map(customerDay => `
                            <div class="customer-day-card">
                                <div class="customer-day-header">
                                    <h5>${customerDay.customer.name}</h5>
                                    <div class="day-balance-change">
                                        Balance: ₹${customerDay.dayStartBalance.toFixed(2)} → 
                                        <span class="${customerDay.dayEndBalance >= 0 ? 'positive' : 'negative'}">
                                            ₹${customerDay.dayEndBalance.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                                <div class="day-transactions">
                                    <span class="credit-amount">+₹${customerDay.totalCredit.toFixed(2)}</span>
                                    <span class="debit-amount">-₹${customerDay.totalDebit.toFixed(2)}</span>
                                    <span class="transaction-count">${customerDay.transactionCount} transactions</span>
                                </div>
                                <div class="transaction-details">
                                    ${customerDay.transactions.map(t => `
                                        <div class="transaction-item ${t.type}">
                                            <span class="time">${new Date(t.timestamp).toLocaleTimeString('en-IN')}</span>
                                            <span class="description">${t.description}</span>
                                            <span class="amount ${t.type}">
                                                ${t.type === 'credit' ? '+' : '-'}₹${t.amount}
                                            </span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
                
                <div class="report-actions">
                    <button class="btn btn-primary" onclick="customerManager.exportDailyReport('${report.date}')">
                        <i class="fas fa-download"></i> Export Report
                    </button>
                    <button class="btn btn-secondary" onclick="customerManager.printDailyReport('${report.date}')">
                        <i class="fas fa-print"></i> Print Report
                    </button>
                </div>
            </div>
        `;
        
        container.innerHTML = reportHTML;
    }
    
    // Export daily report
    exportDailyReport(date) {
        const report = this.generateDailyReport(date);
        
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `daily_balance_report_${date}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Daily report exported successfully', 'success');
    }
    
    // Print daily report
    printDailyReport(date) {
        const report = this.generateDailyReport(date);
        
        const printContent = `
            <html>
            <head>
                <title>Daily Balance Report - ${date}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; font-size: 14px; }
                    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
                    .summary { display: flex; justify-content: space-around; margin: 20px 0; }
                    .summary-item { text-align: center; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
                    .customer-item { border: 1px solid #ddd; margin: 10px 0; padding: 15px; border-radius: 5px; }
                    .customer-header { font-weight: bold; margin-bottom: 10px; }
                    .transaction-list { margin-left: 20px; font-size: 12px; }
                    .positive { color: green; }
                    .negative { color: red; }
                    .footer { text-align: center; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🏪 VRIDDH BILLING - Daily Balance Report</h1>
                    <h2>Date: ${new Date(date).toLocaleDateString('en-IN')}</h2>
                </div>
                
                <div class="summary">
                    <div class="summary-item">
                        <strong>Total Credits (जमा)</strong><br>
                        <span class="positive">₹${report.totalDayCredits.toFixed(2)}</span>
                    </div>
                    <div class="summary-item">
                        <strong>Total Debits (उधार)</strong><br>
                        <span class="negative">₹${report.totalDayDebits.toFixed(2)}</span>
                    </div>
                    <div class="summary-item">
                        <strong>Net Change</strong><br>
                        <span class="${report.totalDayCredits - report.totalDayDebits >= 0 ? 'positive' : 'negative'}">
                            ₹${(report.totalDayCredits - report.totalDayDebits).toFixed(2)}
                        </span>
                    </div>
                </div>
                
                <div class="customers">
                    <h3>Customer Activity (${report.customers.length} active customers)</h3>
                    ${report.customers.map(customerDay => `
                        <div class="customer-item">
                            <div class="customer-header">
                                ${customerDay.customer.name} 
                                (Balance: ₹${customerDay.dayStartBalance.toFixed(2)} → 
                                <span class="${customerDay.dayEndBalance >= 0 ? 'positive' : 'negative'}">
                                    ₹${customerDay.dayEndBalance.toFixed(2)}
                                </span>)
                            </div>
                            <div>Credits: +₹${customerDay.totalCredit.toFixed(2)} | Debits: -₹${customerDay.totalDebit.toFixed(2)} | Transactions: ${customerDay.transactionCount}</div>
                            <div class="transaction-list">
                                ${customerDay.transactions.map(t => `
                                    <div>${new Date(t.timestamp).toLocaleTimeString('en-IN')} - ${t.description} - 
                                    <span class="${t.type}">${t.type === 'credit' ? '+' : '-'}₹${t.amount}</span></div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="footer">
                    <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
                    <p>धन्यवाद! - VRIDDH BILLING</p>
                </div>
            </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    }
}

// Initialize customer management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.customerManager = new CustomerManagement();
});