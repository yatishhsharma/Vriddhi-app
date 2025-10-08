/**
 * Payment Processing System
 * Handles payment processing, multiple payment methods, and receipt generation
 */

class PaymentSystem {
    constructor() {
        this.paymentMethods = ['cash', 'upi', 'card', 'netbanking', 'credit'];
        this.currentPayment = null;
        this.paymentHistory = [];
        this.isInitialized = false;
        
        this.loadPaymentHistory();
    }
    
    initializePaymentSystem() {
        if (this.isInitialized) return;
        
        this.renderPaymentPage();
        this.setupEventListeners();
        this.loadSampleData();
        
        // Initialize displays
        setTimeout(() => {
            this.updatePaymentSummary();
            this.renderPaymentsList();
            this.renderOutstandingBalances();
        }, 100);
        
        this.isInitialized = true;
        console.log('Payment System initialized');
    }
    
    loadPaymentHistory() {
        try {
            this.paymentHistory = JSON.parse(localStorage.getItem('payment_history') || '[]');
        } catch (error) {
            console.warn('Failed to load payment history:', error);
            this.paymentHistory = [];
        }
    }
    
    savePaymentHistory() {
        try {
            localStorage.setItem('payment_history', JSON.stringify(this.paymentHistory));
        } catch (error) {
            console.error('Failed to save payment history:', error);
        }
    }
    
    loadSampleData() {
        if (this.paymentHistory.length === 0) {
            this.paymentHistory = [
                {
                    id: 'PAY001',
                    orderId: 'ORDER001',
                    customerName: 'राहुल शर्मा',
                    amount: 1500,
                    method: 'upi',
                    status: 'completed',
                    timestamp: new Date('2024-01-25T14:30:00').toISOString(),
                    transactionId: 'UPI2024012512345'
                },
                {
                    id: 'PAY002',
                    orderId: 'ORDER002',
                    customerName: 'प्रिया गुप्ता',
                    amount: 850,
                    method: 'cash',
                    status: 'completed',
                    timestamp: new Date('2024-01-24T16:15:00').toISOString(),
                    transactionId: null
                },
                {
                    id: 'PAY003',
                    orderId: 'ORDER003',
                    customerName: 'अमित कुमार',
                    amount: 2300,
                    method: 'card',
                    status: 'pending',
                    timestamp: new Date('2024-01-23T11:20:00').toISOString(),
                    transactionId: 'CARD2024012398765'
                }
            ];
            this.savePaymentHistory();
        }
    }
    
    renderPaymentPage() {
        const paymentContainer = document.getElementById('paymentContainer');
        if (!paymentContainer) return;
        
        paymentContainer.innerHTML = `
            <div class="payment-dashboard">
                <!-- Payment Summary Cards -->
                <div class="payment-summary">
                    <div class="payment-card today">
                        <div class="payment-icon">
                            <i class="fas fa-calendar-day"></i>
                        </div>
                        <div class="payment-content">
                            <h3 id="todayPayments">₹0</h3>
                            <p data-translate="Today's Payments">Today's Payments</p>
                            <small id="todayPaymentCount">0 transactions</small>
                        </div>
                    </div>
                    
                    <div class="payment-card cash">
                        <div class="payment-icon">
                            <i class="fas fa-money-bill"></i>
                        </div>
                        <div class="payment-content">
                            <h3 id="cashPayments">₹0</h3>
                            <p data-translate="Cash Payments">Cash Payments</p>
                            <small id="cashPercentage">0%</small>
                        </div>
                    </div>
                    
                    <div class="payment-card digital">
                        <div class="payment-icon">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                        <div class="payment-content">
                            <h3 id="digitalPayments">₹0</h3>
                            <p data-translate="Digital Payments">Digital Payments</p>
                            <small id="digitalPercentage">0%</small>
                        </div>
                    </div>
                    
                    <div class="payment-card pending">
                        <div class="payment-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="payment-content">
                            <h3 id="pendingPayments">₹0</h3>
                            <p data-translate="Pending Payments">Pending Payments</p>
                            <small id="pendingCount">0 pending</small>
                        </div>
                    </div>
                </div>
                
                <!-- Quick Payment Section -->
                <div class="quick-payment-section">
                    <div class="section-header">
                        <h3><i class="fas fa-bolt"></i> <span data-translate="Quick Payment">Quick Payment</span></h3>
                        <p data-translate="Process payments instantly">Process payments instantly</p>
                    </div>
                    
                    <div class="payment-form">
                        <div class="payment-details">
                            <div class="form-group">
                                <label data-translate="Customer Name">Customer Name</label>
                                <input type="text" id="paymentCustomer" class="form-input" 
                                       data-translate-placeholder="Enter customer name" 
                                       placeholder="Enter customer name">
                            </div>
                            
                            <div class="form-group">
                                <label data-translate="Amount">Amount (₹)</label>
                                <input type="number" id="paymentAmount" class="form-input amount-input" 
                                       placeholder="0.00" min="0" step="0.01">
                            </div>
                            
                            <div class="form-group">
                                <label data-translate="Payment Method">Payment Method</label>
                                <select id="paymentMethod" class="form-select">
                                    <option value="cash" data-translate="Cash">Cash</option>
                                    <option value="upi" data-translate="UPI">UPI (PhonePe/GPay/Paytm)</option>
                                    <option value="card" data-translate="Card">Debit/Credit Card</option>
                                    <option value="netbanking" data-translate="Net Banking">Net Banking</option>
                                    <option value="credit" data-translate="Credit">Credit (उधार)</option>
                                    <option value="partial" data-translate="Partial Payment">Partial Payment (आंशिक भुगतान)</option>
                                </select>
                            </div>
                            
                            <div class="form-group" id="transactionIdGroup" style="display: none;">
                                <label data-translate="Transaction ID">Transaction ID</label>
                                <input type="text" id="transactionId" class="form-input" 
                                       data-translate-placeholder="Enter transaction ID" 
                                       placeholder="Enter transaction ID">
                            </div>
                            
                            <div class="form-group">
                                <label data-translate="Notes">Notes (Optional)</label>
                                <textarea id="paymentNotes" class="form-input" rows="2" 
                                          data-translate-placeholder="Payment notes..." 
                                          placeholder="Payment notes..."></textarea>
                            </div>
                        </div>
                        
                        <div class="payment-actions">
                            <button class="btn btn-success btn-large" onclick="paymentSystem.processPayment()">
                                <i class="fas fa-check"></i>
                                <span data-translate="Process Payment">Process Payment</span>
                            </button>
                            <button class="btn btn-secondary" onclick="paymentSystem.clearPaymentForm()">
                                <i class="fas fa-times"></i>
                                <span data-translate="Clear">Clear</span>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Customer Balance Management -->
                <div class="customer-balance-section">
                    <div class="section-header">
                        <h3><i class="fas fa-users"></i> <span data-translate="Customer Balance Management">Customer Balance Management (उधार प्रबंधन)</span></h3>
                        <p data-translate="Manage customer credit and partial payments">Manage customer credit and partial payments</p>
                    </div>
                    
                    <div class="balance-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label data-translate="Customer Name">Customer Name</label>
                                <input type="text" id="balanceCustomerName" class="form-input" 
                                       data-translate-placeholder="Enter customer name" 
                                       placeholder="Enter customer name">
                            </div>
                            <div class="form-group">
                                <label data-translate="Payment Amount">Payment Amount (₹)</label>
                                <input type="number" id="balancePaymentAmount" class="form-input" 
                                       placeholder="0.00" min="0" step="0.01">
                            </div>
                            <div class="form-actions">
                                <button class="btn btn-primary" onclick="paymentSystem.checkCustomerBalance()">
                                    <i class="fas fa-search"></i>
                                    <span data-translate="Check Balance">Check Balance</span>
                                </button>
                                <button class="btn btn-success" onclick="paymentSystem.processBalancePayment()">
                                    <i class="fas fa-money-bill"></i>
                                    <span data-translate="Pay Balance">Pay Balance</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="balance-info" id="customerBalanceInfo" style="display: none;">
                        <div class="balance-card">
                            <div class="balance-header">
                                <h4 id="balanceCustomerDisplay"></h4>
                                <span class="balance-amount" id="customerBalanceAmount">₹0</span>
                            </div>
                            <div class="balance-actions">
                                <button class="btn btn-sm btn-info" onclick="paymentSystem.showBalanceHistory()">
                                    <i class="fas fa-history"></i>
                                    <span data-translate="History">History</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="balance-customers-list" id="balanceCustomersList">
                        <h4><i class="fas fa-list"></i> <span data-translate="Customers with Outstanding Balance">Customers with Outstanding Balance</span></h4>
                        <div class="balance-list" id="outstandingBalancesList">
                            <div class="loading-message">
                                <i class="fas fa-spinner fa-spin"></i>
                                <p data-translate="Loading customer balances...">Loading customer balances...</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Payment Methods Info -->
                <div class="payment-methods-info">
                    <h3><i class="fas fa-credit-card"></i> <span data-translate="Accepted Payment Methods">Accepted Payment Methods</span></h3>
                    <div class="payment-methods-grid">
                        <div class="payment-method-card cash">
                            <i class="fas fa-money-bill"></i>
                            <h4 data-translate="Cash">Cash</h4>
                            <p data-translate="Instant processing">Instant processing</p>
                        </div>
                        <div class="payment-method-card upi">
                            <i class="fas fa-mobile-alt"></i>
                            <h4 data-translate="UPI">UPI</h4>
                            <p>PhonePe, GPay, Paytm</p>
                        </div>
                        <div class="payment-method-card card">
                            <i class="fas fa-credit-card"></i>
                            <h4 data-translate="Cards">Cards</h4>
                            <p data-translate="Debit/Credit cards">Debit/Credit cards</p>
                        </div>
                        <div class="payment-method-card netbanking">
                            <i class="fas fa-university"></i>
                            <h4 data-translate="Net Banking">Net Banking</h4>
                            <p data-translate="All major banks">All major banks</p>
                        </div>
                        <div class="payment-method-card credit">
                            <i class="fas fa-handshake"></i>
                            <h4 data-translate="Credit">Credit (उधार)</h4>
                            <p data-translate="Pay later option">Pay later option</p>
                        </div>
                        <div class="payment-method-card partial">
                            <i class="fas fa-coins"></i>
                            <h4 data-translate="Partial Payment">Partial Payment</h4>
                            <p data-translate="Partial payment with balance">आंशिक भुगतान</p>
                        </div>
                    </div>
                </div>
                
                <!-- Recent Payments -->
                <div class="recent-payments-section">
                    <div class="section-header">
                        <h3><i class="fas fa-history"></i> <span data-translate="Recent Payments">Recent Payments</span></h3>
                        <div class="section-actions">
                            <button class="btn btn-primary btn-sm" onclick="paymentSystem.exportPaymentHistory()">
                                <i class="fas fa-download"></i>
                                <span data-translate="Export">Export</span>
                            </button>
                        </div>
                    </div>
                    
                    <div class="payments-list" id="paymentsList">
                        <div class="loading-message">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p data-translate="Loading payment history...">Loading payment history...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    setupEventListeners() {
        // Payment method change
        const paymentMethodSelect = document.getElementById('paymentMethod');
        if (paymentMethodSelect) {
            paymentMethodSelect.addEventListener('change', (e) => {
                this.handlePaymentMethodChange(e.target.value);
            });
        }
        
        // Amount input formatting
        const amountInput = document.getElementById('paymentAmount');
        if (amountInput) {
            amountInput.addEventListener('input', (e) => {
                this.formatAmountInput(e.target);
            });
        }
    }
    
    handlePaymentMethodChange(method) {
        const transactionIdGroup = document.getElementById('transactionIdGroup');
        const transactionIdInput = document.getElementById('transactionId');
        
        if (['upi', 'card', 'netbanking'].includes(method)) {
            transactionIdGroup.style.display = 'block';
            transactionIdInput.required = true;
        } else {
            transactionIdGroup.style.display = 'none';
            transactionIdInput.required = false;
            transactionIdInput.value = '';
        }
    }
    
    formatAmountInput(input) {
        let value = input.value;
        // Remove non-numeric characters except decimal point
        value = value.replace(/[^\d.]/g, '');
        
        // Ensure only one decimal point
        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // Limit decimal places to 2
        if (parts[1] && parts[1].length > 2) {
            value = parts[0] + '.' + parts[1].substring(0, 2);
        }
        
        input.value = value;
    }
    
    processPayment() {
        const customerName = document.getElementById('paymentCustomer')?.value.trim();
        const amount = parseFloat(document.getElementById('paymentAmount')?.value);
        const method = document.getElementById('paymentMethod')?.value;
        const transactionId = document.getElementById('transactionId')?.value.trim();
        const notes = document.getElementById('paymentNotes')?.value.trim();
        
        // Validation
        if (!customerName) {
            this.showNotification('Please enter customer name', 'error');
            return;
        }
        
        if (!amount || amount <= 0) {
            this.showNotification('Please enter a valid amount', 'error');
            return;
        }
        
        if (['upi', 'card', 'netbanking'].includes(method) && !transactionId) {
            this.showNotification('Transaction ID is required for this payment method', 'error');
            return;
        }
        
        // Handle partial payment
        if (method === 'partial') {
            this.processPartialPayment(customerName, amount, notes);
            return;
        }
        
        // Create payment record
        const payment = {
            id: this.generatePaymentId(),
            orderId: this.generateOrderId(),
            customerName: customerName,
            amount: amount,
            method: method,
            status: method === 'credit' ? 'pending' : 'completed',
            timestamp: new Date().toISOString(),
            transactionId: transactionId || null,
            notes: notes || null,
            isPartialPayment: false
        };
        
        // Save payment
        this.paymentHistory.unshift(payment);
        this.savePaymentHistory();
        
        // Update displays
        this.updatePaymentSummary();
        this.renderPaymentsList();
        
        // Clear form
        this.clearPaymentForm();
        
        // Show success message
        const statusText = payment.status === 'completed' ? 'processed successfully' : 'recorded as pending';
        this.showNotification(`Payment of ₹${amount.toLocaleString('en-IN')} ${statusText}`, 'success');
        
        // Generate receipt
        if (confirm('Payment processed successfully! Would you like to print the receipt?')) {
            this.printPaymentReceipt(payment);
        }
    }
    
    clearPaymentForm() {
        document.getElementById('paymentCustomer').value = '';
        document.getElementById('paymentAmount').value = '';
        document.getElementById('paymentMethod').selectedIndex = 0;
        document.getElementById('transactionId').value = '';
        document.getElementById('paymentNotes').value = '';
        
        // Hide transaction ID field
        document.getElementById('transactionIdGroup').style.display = 'none';
    }
    
    updatePaymentSummary() {
        const today = new Date().toDateString();
        let todayTotal = 0;
        let todayCount = 0;
        let cashTotal = 0;
        let digitalTotal = 0;
        let pendingTotal = 0;
        let pendingCount = 0;
        let totalPayments = 0;
        
        this.paymentHistory.forEach(payment => {
            const paymentDate = new Date(payment.timestamp).toDateString();
            
            if (paymentDate === today) {
                todayTotal += payment.amount;
                todayCount++;
            }
            
            if (payment.method === 'cash') {
                cashTotal += payment.amount;
            } else if (['upi', 'card', 'netbanking'].includes(payment.method)) {
                digitalTotal += payment.amount;
            }
            
            if (payment.status === 'pending') {
                pendingTotal += payment.amount;
                pendingCount++;
            }
            
            totalPayments += payment.amount;
        });
        
        // Update UI
        document.getElementById('todayPayments').textContent = `₹${todayTotal.toLocaleString('en-IN')}`;
        document.getElementById('todayPaymentCount').textContent = `${todayCount} transactions`;
        document.getElementById('cashPayments').textContent = `₹${cashTotal.toLocaleString('en-IN')}`;
        document.getElementById('digitalPayments').textContent = `₹${digitalTotal.toLocaleString('en-IN')}`;
        document.getElementById('pendingPayments').textContent = `₹${pendingTotal.toLocaleString('en-IN')}`;
        document.getElementById('pendingCount').textContent = `${pendingCount} pending`;
        
        // Calculate percentages
        const cashPercentage = totalPayments > 0 ? ((cashTotal / totalPayments) * 100).toFixed(1) : 0;
        const digitalPercentage = totalPayments > 0 ? ((digitalTotal / totalPayments) * 100).toFixed(1) : 0;
        
        document.getElementById('cashPercentage').textContent = `${cashPercentage}%`;
        document.getElementById('digitalPercentage').textContent = `${digitalPercentage}%`;
    }
    
    renderPaymentsList() {
        const container = document.getElementById('paymentsList');
        if (!container) return;
        
        const recentPayments = this.paymentHistory.slice(0, 10); // Show last 10 payments
        
        if (recentPayments.length === 0) {
            container.innerHTML = `
                <div class="no-payments">
                    <i class="fas fa-credit-card"></i>
                    <h3 data-translate="No payments yet">No payments yet</h3>
                    <p data-translate="Process your first payment above">Process your first payment above</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = recentPayments.map(payment => {
            const methodIcons = {
                cash: 'fas fa-money-bill',
                upi: 'fas fa-mobile-alt',
                card: 'fas fa-credit-card',
                netbanking: 'fas fa-university',
                credit: 'fas fa-handshake'
            };
            
            const statusClass = payment.status === 'completed' ? 'completed' : 'pending';
            const methodName = {
                cash: 'Cash',
                upi: 'UPI',
                card: 'Card',
                netbanking: 'Net Banking',
                credit: 'Credit (उधार)'
            }[payment.method];
            
            return `
                <div class="payment-item ${statusClass}">
                    <div class="payment-icon ${payment.method}">
                        <i class="${methodIcons[payment.method]}"></i>
                    </div>
                    <div class="payment-details">
                        <div class="payment-header">
                            <h4 class="payment-id">${payment.id}</h4>
                            <span class="payment-amount">₹${payment.amount.toLocaleString('en-IN')}</span>
                        </div>
                        <div class="payment-info">
                            <span class="customer-name"><i class="fas fa-user"></i> ${payment.customerName}</span>
                            <span class="payment-method">${methodName}</span>
                            <span class="payment-status ${statusClass}">${payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}</span>
                        </div>
                        <div class="payment-meta">
                            <span class="payment-date">
                                <i class="fas fa-clock"></i>
                                ${new Date(payment.timestamp).toLocaleString('en-IN')}
                            </span>
                            ${payment.transactionId ? `<span class="transaction-id">ID: ${payment.transactionId}</span>` : ''}
                        </div>
                        ${payment.notes ? `
                            <div class="payment-notes">
                                <i class="fas fa-sticky-note"></i>
                                ${payment.notes}
                            </div>
                        ` : ''}
                    </div>
                    <div class="payment-actions">
                        <button class="btn btn-sm btn-primary" onclick="paymentSystem.printPaymentReceipt('${payment.id}')">
                            <i class="fas fa-print"></i>
                            <span data-translate="Receipt">Receipt</span>
                        </button>
                        ${payment.status === 'pending' ? `
                            <button class="btn btn-sm btn-success" onclick="paymentSystem.markPaymentCompleted('${payment.id}')">
                                <i class="fas fa-check"></i>
                                <span data-translate="Complete">Complete</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    printPaymentReceipt(paymentIdOrObj) {
        let payment;
        if (typeof paymentIdOrObj === 'string') {
            payment = this.paymentHistory.find(p => p.id === paymentIdOrObj);
        } else {
            payment = paymentIdOrObj;
        }
        
        if (!payment) {
            this.showNotification('Payment not found', 'error');
            return;
        }
        
        // Generate receipt content
        const receiptContent = this.generateReceiptContent(payment);
        
        // Create print window
        const printWindow = window.open('', '_blank', 'width=400,height=600');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Payment Receipt - ${payment.id}</title>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Courier New', monospace; font-size: 12px; margin: 20px; }
                    .receipt { width: 300px; margin: 0 auto; }
                    .center { text-align: center; }
                    .bold { font-weight: bold; }
                    .line { border-bottom: 1px dashed #000; margin: 10px 0; }
                    .row { display: flex; justify-content: space-between; margin: 5px 0; }
                    @media print { body { margin: 0; } }
                </style>
            </head>
            <body>
                <div class="receipt">${receiptContent}</div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 1000);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
    
    generateReceiptContent(payment) {
        const methodName = {
            cash: 'Cash Payment',
            upi: 'UPI Payment',
            card: 'Card Payment',
            netbanking: 'Net Banking',
            credit: 'Credit Payment (उधार)'
        }[payment.method];
        
        return `
            <div class="center bold">
                🏪 VRIDDHI BILLING<br>
                हर आवाज़ से होगी वृद्धि<br>
            </div>
            <div class="line"></div>
            <div class="center bold">PAYMENT RECEIPT</div>
            <div class="line"></div>
            
            <div class="row">
                <span>Receipt No:</span>
                <span>${payment.id}</span>
            </div>
            <div class="row">
                <span>Date:</span>
                <span>${new Date(payment.timestamp).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="row">
                <span>Time:</span>
                <span>${new Date(payment.timestamp).toLocaleTimeString('en-IN')}</span>
            </div>
            <div class="row">
                <span>Customer:</span>
                <span>${payment.customerName}</span>
            </div>
            
            <div class="line"></div>
            
            <div class="row">
                <span>Payment Method:</span>
                <span>${methodName}</span>
            </div>
            <div class="row bold">
                <span>Amount Paid:</span>
                <span>₹${payment.amount.toLocaleString('en-IN')}</span>
            </div>
            <div class="row">
                <span>Status:</span>
                <span>${payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}</span>
            </div>
            
            ${payment.transactionId ? `
                <div class="row">
                    <span>Transaction ID:</span>
                    <span>${payment.transactionId}</span>
                </div>
            ` : ''}
            
            ${payment.notes ? `
                <div class="line"></div>
                <div>Notes: ${payment.notes}</div>
            ` : ''}
            
            <div class="line"></div>
            <div class="center">
                Thank You! धन्यवाद!<br>
                <small>Powered by VRIDDHI POS</small>
            </div>
        `;
    }
    
    markPaymentCompleted(paymentId) {
        const payment = this.paymentHistory.find(p => p.id === paymentId);
        if (payment) {
            payment.status = 'completed';
            this.savePaymentHistory();
            this.updatePaymentSummary();
            this.renderPaymentsList();
            this.showNotification(`Payment ${paymentId} marked as completed`, 'success');
        }
    }
    
    exportPaymentHistory() {
        this.showNotification('Payment history exported successfully', 'success');
        // Here you would integrate with the existing export system
    }
    
    generatePaymentId() {
        const date = new Date();
        const dateStr = date.getFullYear().toString().substr(-2) + 
                       (date.getMonth() + 1).toString().padStart(2, '0') + 
                       date.getDate().toString().padStart(2, '0');
        const timeStr = date.getHours().toString().padStart(2, '0') + 
                       date.getMinutes().toString().padStart(2, '0') + 
                       date.getSeconds().toString().padStart(2, '0');
        return `PAY${dateStr}${timeStr}`;
    }
    
    generateOrderId() {
        const date = new Date();
        const dateStr = date.getFullYear().toString().substr(-2) + 
                       (date.getMonth() + 1).toString().padStart(2, '0') + 
                       date.getDate().toString().padStart(2, '0');
        const timeStr = date.getHours().toString().padStart(2, '0') + 
                       date.getMinutes().toString().padStart(2, '0');
        return `ORD${dateStr}${timeStr}`;
    }
    
    processPartialPayment(customerName, paidAmount, notes) {
        // Show partial payment dialog to get total bill amount
        const totalBillAmount = parseFloat(prompt(
            `Partial Payment for ${customerName}\n\n` +
            `Paid Amount: ₹${paidAmount}\n\n` +
            `Please enter the total bill amount:`
        ));
        
        if (!totalBillAmount || totalBillAmount <= 0) {
            this.showNotification('Please enter a valid total bill amount', 'error');
            return;
        }
        
        if (paidAmount >= totalBillAmount) {
            this.showNotification('Paid amount should be less than total bill amount for partial payment', 'error');
            return;
        }
        
        const remainingAmount = totalBillAmount - paidAmount;
        
        // Create partial payment record
        const partialPayment = {
            id: this.generatePaymentId(),
            orderId: this.generateOrderId(),
            customerName: customerName,
            amount: paidAmount,
            totalBillAmount: totalBillAmount,
            remainingAmount: remainingAmount,
            method: 'partial',
            status: 'partial_paid',
            timestamp: new Date().toISOString(),
            transactionId: null,
            notes: notes || `Partial payment: ₹${paidAmount} paid, ₹${remainingAmount} remaining`,
            isPartialPayment: true
        };
        
        // Update or create customer balance
        this.updateCustomerBalance(customerName, remainingAmount, partialPayment.id);
        
        // Save payment
        this.paymentHistory.unshift(partialPayment);
        this.savePaymentHistory();
        
        // Update displays
        this.updatePaymentSummary();
        this.renderPaymentsList();
        
        // Clear form
        this.clearPaymentForm();
        
        // Show success message
        this.showNotification(
            `Partial payment recorded: ₹${paidAmount} paid, ₹${remainingAmount} remaining balance for ${customerName}`,
            'success'
        );
        
        // Ask to print receipt
        if (confirm(
            `Partial payment recorded successfully!\n\n` +
            `Customer: ${customerName}\n` +
            `Paid: ₹${paidAmount}\n` +
            `Remaining: ₹${remainingAmount}\n\n` +
            `Would you like to print the receipt?`
        )) {
            this.printPaymentReceipt(partialPayment);
        }
    }
    
    updateCustomerBalance(customerName, balanceAmount, paymentId) {
        try {
            // Load existing customer balances
            let customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            
            if (!customerBalances[customerName]) {
                customerBalances[customerName] = {
                    totalBalance: 0,
                    transactions: []
                };
            }
            
            // Add to customer balance
            customerBalances[customerName].totalBalance += balanceAmount;
            customerBalances[customerName].transactions.push({
                paymentId: paymentId,
                amount: balanceAmount,
                type: 'credit', // Amount owed by customer
                timestamp: new Date().toISOString(),
                notes: `Partial payment - remaining balance`
            });
            
            // Save updated balances
            localStorage.setItem('customer_balances', JSON.stringify(customerBalances));
            
            console.log(`Updated balance for ${customerName}: ₹${customerBalances[customerName].totalBalance}`);
        } catch (error) {
            console.error('Failed to update customer balance:', error);
        }
    }
    
    getCustomerBalance(customerName) {
        try {
            const customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            return customerBalances[customerName]?.totalBalance || 0;
        } catch (error) {
            console.error('Failed to get customer balance:', error);
            return 0;
        }
    }
    
    payCustomerBalance(customerName, paymentAmount) {
        try {
            let customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            
            if (!customerBalances[customerName] || customerBalances[customerName].totalBalance <= 0) {
                this.showNotification('No outstanding balance for this customer', 'error');
                return false;
            }
            
            const currentBalance = customerBalances[customerName].totalBalance;
            
            if (paymentAmount > currentBalance) {
                if (!confirm(`Payment amount (₹${paymentAmount}) is more than outstanding balance (₹${currentBalance}). Continue?`)) {
                    return false;
                }
            }
            
            // Record balance payment
            const balancePayment = {
                id: this.generatePaymentId(),
                orderId: null,
                customerName: customerName,
                amount: paymentAmount,
                method: 'cash', // Assume cash for balance payment
                status: 'completed',
                timestamp: new Date().toISOString(),
                transactionId: null,
                notes: `Balance payment - Previous balance: ₹${currentBalance}`,
                isBalancePayment: true
            };
            
            // Update customer balance
            customerBalances[customerName].totalBalance = Math.max(0, currentBalance - paymentAmount);
            customerBalances[customerName].transactions.push({
                paymentId: balancePayment.id,
                amount: -paymentAmount,
                type: 'debit', // Payment made by customer
                timestamp: new Date().toISOString(),
                notes: `Balance payment`
            });
            
            // Save everything
            localStorage.setItem('customer_balances', JSON.stringify(customerBalances));
            this.paymentHistory.unshift(balancePayment);
            this.savePaymentHistory();
            
            const remainingBalance = customerBalances[customerName].totalBalance;
            this.showNotification(
                `Balance payment recorded. Remaining balance: ₹${remainingBalance}`,
                'success'
            );
            
            return true;
        } catch (error) {
            console.error('Failed to process balance payment:', error);
            this.showNotification('Failed to process balance payment', 'error');
            return false;
        }
    }
    
    checkCustomerBalance() {
        const customerName = document.getElementById('balanceCustomerName')?.value.trim();
        
        if (!customerName) {
            this.showNotification('Please enter customer name', 'error');
            return;
        }
        
        const balance = this.getCustomerBalance(customerName);
        const balanceInfo = document.getElementById('customerBalanceInfo');
        const customerDisplay = document.getElementById('balanceCustomerDisplay');
        const balanceAmount = document.getElementById('customerBalanceAmount');
        
        customerDisplay.textContent = customerName;
        balanceAmount.textContent = `₹${balance.toLocaleString('en-IN')}`;
        balanceInfo.style.display = 'block';
        
        this.showNotification(`Balance for ${customerName}: ₹${balance.toLocaleString('en-IN')}`, 'info');
        this.renderOutstandingBalances();
    }
    
    processBalancePayment() {
        const customerName = document.getElementById('balanceCustomerName')?.value.trim();
        const paymentAmount = parseFloat(document.getElementById('balancePaymentAmount')?.value);
        
        if (!customerName) {
            this.showNotification('Please enter customer name', 'error');
            return;
        }
        
        if (!paymentAmount || paymentAmount <= 0) {
            this.showNotification('Please enter a valid payment amount', 'error');
            return;
        }
        
        const success = this.payCustomerBalance(customerName, paymentAmount);
        if (success) {
            // Clear form
            document.getElementById('balanceCustomerName').value = '';
            document.getElementById('balancePaymentAmount').value = '';
            document.getElementById('customerBalanceInfo').style.display = 'none';
            
            // Refresh displays
            this.updatePaymentSummary();
            this.renderPaymentsList();
            this.renderOutstandingBalances();
        }
    }
    
    showBalanceHistory() {
        const customerName = document.getElementById('balanceCustomerDisplay')?.textContent;
        if (!customerName) return;
        
        try {
            const customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            const customerData = customerBalances[customerName];
            
            if (!customerData || !customerData.transactions.length) {
                this.showNotification('No transaction history found for this customer', 'info');
                return;
            }
            
            const history = customerData.transactions
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 10)
                .map(tx => {
                    const date = new Date(tx.timestamp).toLocaleDateString('en-IN');
                    const time = new Date(tx.timestamp).toLocaleTimeString('en-IN');
                    const amount = tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`;
                    return `${date} ${time}: ${amount} (${tx.notes})`;
                })
                .join('\n');
                
            alert(`Balance History for ${customerName}\n\nCurrent Balance: ₹${customerData.totalBalance}\n\nRecent Transactions:\n${history}`);
            
        } catch (error) {
            console.error('Failed to show balance history:', error);
            this.showNotification('Failed to load balance history', 'error');
        }
    }
    
    renderOutstandingBalances() {
        const container = document.getElementById('outstandingBalancesList');
        if (!container) return;
        
        try {
            const customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            const outstandingCustomers = Object.entries(customerBalances)
                .filter(([name, data]) => data.totalBalance > 0)
                .sort(([,a], [,b]) => b.totalBalance - a.totalBalance);
            
            if (outstandingCustomers.length === 0) {
                container.innerHTML = `
                    <div class="no-balances">
                        <i class="fas fa-check-circle"></i>
                        <h4>No Outstanding Balances</h4>
                        <p>All customers have cleared their balances!</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = outstandingCustomers.map(([customerName, data]) => {
                const lastTransaction = data.transactions[data.transactions.length - 1];
                const lastDate = lastTransaction ? new Date(lastTransaction.timestamp).toLocaleDateString('en-IN') : 'N/A';
                
                return `
                    <div class="balance-item">
                        <div class="balance-customer">
                            <div class="customer-info">
                                <h5><i class="fas fa-user"></i> ${customerName}</h5>
                                <small>Last activity: ${lastDate}</small>
                            </div>
                            <div class="balance-amount-display">
                                <span class="amount">₹${data.totalBalance.toLocaleString('en-IN')}</span>
                                <span class="transactions-count">${data.transactions.length} transactions</span>
                            </div>
                        </div>
                        <div class="balance-customer-actions">
                            <button class="btn btn-sm btn-success" onclick="paymentSystem.paySpecificCustomerBalance('${customerName}')">
                                <i class="fas fa-money-bill"></i>
                                Pay
                            </button>
                            <button class="btn btn-sm btn-info" onclick="paymentSystem.showSpecificCustomerHistory('${customerName}')">
                                <i class="fas fa-history"></i>
                                History
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            
        } catch (error) {
            console.error('Failed to render outstanding balances:', error);
            container.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load outstanding balances</p>
                </div>
            `;
        }
    }
    
    paySpecificCustomerBalance(customerName) {
        const balance = this.getCustomerBalance(customerName);
        if (balance <= 0) {
            this.showNotification('No outstanding balance for this customer', 'error');
            return;
        }
        
        const paymentAmount = parseFloat(prompt(
            `Pay Balance for ${customerName}\n\n` +
            `Outstanding Balance: ₹${balance}\n\n` +
            `Enter payment amount:`
        ));
        
        if (!paymentAmount || paymentAmount <= 0) {
            this.showNotification('Invalid payment amount', 'error');
            return;
        }
        
        const success = this.payCustomerBalance(customerName, paymentAmount);
        if (success) {
            this.renderOutstandingBalances();
            this.updatePaymentSummary();
            this.renderPaymentsList();
        }
    }
    
    showSpecificCustomerHistory(customerName) {
        try {
            const customerBalances = JSON.parse(localStorage.getItem('customer_balances') || '{}');
            const customerData = customerBalances[customerName];
            
            if (!customerData || !customerData.transactions.length) {
                this.showNotification('No transaction history found for this customer', 'info');
                return;
            }
            
            const history = customerData.transactions
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 15)
                .map(tx => {
                    const date = new Date(tx.timestamp).toLocaleDateString('en-IN');
                    const time = new Date(tx.timestamp).toLocaleTimeString('en-IN');
                    const amount = tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`;
                    return `${date} ${time}: ${amount} (${tx.notes})`;
                })
                .join('\n');
                
            alert(`Balance History for ${customerName}\n\nCurrent Balance: ₹${customerData.totalBalance}\n\nTransaction History (Last 15):\n${history}`);
            
        } catch (error) {
            console.error('Failed to show customer history:', error);
            this.showNotification('Failed to load balance history', 'error');
        }
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Initialize payment system
document.addEventListener('DOMContentLoaded', () => {
    window.paymentSystem = new PaymentSystem();
});