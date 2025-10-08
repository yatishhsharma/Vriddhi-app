/**
 * Order Management System
 * Handles order processing, payment, and customer management
 */

class OrderManagement {
    constructor() {
        this.currentOrder = [];
        this.totalAmount = 0;
        this.customerName = '';
        this.paymentMethod = 'Cash';
        this.paymentStatus = 'Paid';
        this.init();
    }
    
    init() {
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Process manual order button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'processManualOrder') {
                const customerName = document.getElementById('manualCustomerName')?.value;
                if (customerName) this.customerName = customerName;
                this.processOrder();
            }
        });
    }

    addItem(item, quantity) {
        const existingItem = this.currentOrder.find(orderItem => orderItem.code === item.code);
        
        if (existingItem) {
            existingItem.quantity += quantity;
            existingItem.total = existingItem.quantity * existingItem.price;
        } else {
            this.currentOrder.push({
                code: item.code,
                name: item.name,
                price: item.price,
                quantity: quantity,
                total: quantity * item.price
            });
        }

        this.calculateTotal();
        this.updateOrderDisplay();
    }

    removeItem(index) {
        this.currentOrder.splice(index, 1);
        this.calculateTotal();
        this.updateOrderDisplay();
    }

    clearOrder() {
        this.currentOrder = [];
        this.totalAmount = 0;
        this.updateOrderDisplay();
    }

    calculateTotal() {
        this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
    }

    updateOrderDisplay() {
        this.updateManualOrderDisplay();
        this.updateVoiceOrderDisplay();
    }

    updateManualOrderDisplay() {
        const orderItems = document.getElementById('manualOrderItems');
        const orderTotal = document.getElementById('manualOrderTotal');
        
        if (!orderItems || !orderTotal) return;

        if (this.currentOrder.length === 0) {
            orderItems.innerHTML = '<p class="empty-order">No items added</p>';
            orderTotal.textContent = 'Total: ₹0';
            return;
        }

        orderItems.innerHTML = '';
        this.currentOrder.forEach((item, index) => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-details">${item.quantity} x ₹${item.price}</div>
                </div>
                <div class="item-total">₹${item.total}</div>
                <button class="remove-item" onclick="orderManager.removeItem(${index})">×</button>
            `;
            orderItems.appendChild(orderItem);
        });

        orderTotal.textContent = `Total: ₹${this.totalAmount}`;
    }

    updateVoiceOrderDisplay() {
        const orderTable = document.getElementById('voiceOrderTable');
        const orderTotal = document.getElementById('voiceOrderTotal');
        
        if (!orderTable || !orderTotal) return;

        if (this.currentOrder.length === 0) {
            orderTable.innerHTML = '<p class="empty-order">No items added yet</p>';
            orderTotal.innerHTML = '<strong>Total: ₹0</strong>';
            return;
        }

        let tableHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f3f4f6; border-bottom: 1px solid #e5e7eb;">
                        <th style="padding: 8px; text-align: left;">Item</th>
                        <th style="padding: 8px; text-align: center;">Qty</th>
                        <th style="padding: 8px; text-align: right;">Unit Price</th>
                        <th style="padding: 8px; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
        `;

        this.currentOrder.forEach(item => {
            tableHTML += `
                <tr style="border-bottom: 1px solid #e5e7eb;">
                    <td style="padding: 8px;">${item.name}</td>
                    <td style="padding: 8px; text-align: center;">${item.quantity}</td>
                    <td style="padding: 8px; text-align: right;">₹${item.price}</td>
                    <td style="padding: 8px; text-align: right;">₹${item.total}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        orderTable.innerHTML = tableHTML;
        orderTotal.innerHTML = `<strong>Total: ₹${this.totalAmount}</strong>`;
    }

    processOrder() {
        if (this.currentOrder.length === 0) {
            this.showNotification('No items in order to process', 'warning');
            return;
        }

        this.showOrderModal();
    }

    showOrderModal() {
        const modal = document.getElementById('orderModal');
        const modalBody = document.getElementById('orderModalBody');
        
        if (!modal || !modalBody) return;

        modalBody.innerHTML = `
            <div class="order-processing-form">
                <h4>Process Order</h4>
                <div class="order-summary">
                    <div class="order-items">
                        ${this.currentOrder.map(item => `
                            <div class="order-item">
                                <span>${item.quantity} x ${item.name}</span>
                                <span>₹${item.total}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-total">
                        <strong>Total: ₹${this.totalAmount}</strong>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="customerName">Customer Name:</label>
                    <input type="text" id="customerName" value="${this.customerName}" required>
                </div>
                
                <div class="form-group">
                    <label for="paymentMethod">Payment Method:</label>
                    <select id="paymentMethod" required>
                        <option value="Cash" ${this.paymentMethod === 'Cash' ? 'selected' : ''}>Cash</option>
                        <option value="UPI" ${this.paymentMethod === 'UPI' ? 'selected' : ''}>UPI</option>
                        <option value="Balance" ${this.paymentMethod === 'Balance' ? 'selected' : ''}>Balance</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="paymentStatus">Payment Status:</label>
                    <select id="paymentStatus" required>
                        <option value="Paid" ${this.paymentStatus === 'Paid' ? 'selected' : ''}>Paid</option>
                        <option value="Pending" ${this.paymentStatus === 'Pending' ? 'selected' : ''}>Pending</option>
                    </select>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="orderManager.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="orderManager.submitOrder()">Process Order</button>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    async submitOrder() {
        const customerName = document.getElementById('customerName').value;
        const paymentMethod = document.getElementById('paymentMethod').value;
        const paymentStatus = document.getElementById('paymentStatus').value;

        if (!customerName.trim()) {
            this.showNotification('Please enter customer name', 'warning');
            return;
        }

        try {
            const orderData = {
                customerName: customerName,
                orders: this.currentOrder,
                totalAmount: this.totalAmount,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus,
                timestamp: new Date().toISOString()
            };

            // Process customer khata if customer management is available
            if (window.customerManager) {
                const customer = window.customerManager.getOrCreateCustomer(customerName);
                window.customerManager.processCustomerOrder(customer.id, orderData);
                
                if (paymentMethod === 'Balance') {
                    this.showNotification(`Order processed! Used ₹${this.totalAmount} from ${customerName}'s balance`, 'success');
                } else if (paymentStatus === 'Pending') {
                    this.showNotification(`Order processed! ₹${this.totalAmount} added to ${customerName}'s pending balance`, 'warning');
                } else {
                    this.showNotification('Order processed successfully!', 'success');
                }
            } else {
                // Fallback without customer management
                this.showNotification('Order processed successfully!', 'success');
            }

            // Simulate API call for logging
            console.log('Processing order:', orderData);
            
            // Add to order tracking system
            if (window.orderTracker) {
                const orderForTracking = {
                    ...orderData,
                    orderType: 'manual',
                    customerPhone: '', // Could be enhanced to capture phone
                    voiceOrder: this.currentOrder.some(item => item.voiceAdded),
                    items: this.currentOrder // Ensure items are included
                };
                window.orderTracker.addOrder(orderForTracking);
            }
            
            // Clear order and close modal
            this.clearOrder();
            this.closeModal();
            
            // Update dashboard
            if (window.app) {
                window.app.loadDashboardData();
            }

        } catch (error) {
            console.error('Error processing order:', error);
            this.showNotification('Error processing order', 'error');
        }
    }

    closeModal() {
        const modal = document.getElementById('orderModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    // Export order data
    exportOrder() {
        if (this.currentOrder.length === 0) {
            this.showNotification('No items to export', 'warning');
            return;
        }

        const orderData = {
            customerName: this.customerName,
            orders: this.currentOrder,
            totalAmount: this.totalAmount,
            timestamp: new Date().toISOString()
        };

        const dataStr = JSON.stringify(orderData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `order_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Order exported successfully', 'success');
    }

    // Print order
    printOrder() {
        if (this.currentOrder.length === 0) {
            this.showNotification('No items to print', 'warning');
            return;
        }

        const printWindow = window.open('', '_blank');
        const printContent = this.generatePrintContent();
        
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    }

    generatePrintContent() {
        const now = new Date();
        const dateTime = now.toLocaleString();
        
        let content = `
            <html>
            <head>
                <title>Order Receipt</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .order-info { margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .total { font-weight: bold; font-size: 1.2em; }
                    .footer { margin-top: 20px; text-align: center; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Vriddhi POS</h1>
                    <p>Order Receipt</p>
                </div>
                
                <div class="order-info">
                    <p><strong>Customer:</strong> ${this.customerName || 'Walk-in'}</p>
                    <p><strong>Date/Time:</strong> ${dateTime}</p>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        this.currentOrder.forEach(item => {
            content += `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>₹${item.price}</td>
                    <td>₹${item.total}</td>
                </tr>
            `;
        });

        content += `
                    </tbody>
                </table>
                
                <div class="total">
                    <p>Total Amount: ₹${this.totalAmount}</p>
                </div>
                
                <div class="footer">
                    <p>Thank you for your business!</p>
                </div>
            </body>
            </html>
        `;

        return content;
    }
}

// Initialize order management
document.addEventListener('DOMContentLoaded', () => {
    window.orderManager = new OrderManagement();
});