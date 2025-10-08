/**
 * Order Tracking and Management System
 * Handles order entries, status tracking, and order history management
 */

class OrderTrackingSystem {
    constructor() {
        this.orders = [];
        this.orderStatuses = {
            PENDING: 'pending',
            PROCESSING: 'processing',
            READY: 'ready',
            COMPLETED: 'completed',
            CANCELLED: 'cancelled'
        };
        this.init();
    }
    
    init() {
        this.loadOrderData();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Order status updates
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('status-update-btn')) {
                const orderId = e.target.dataset.orderId;
                const newStatus = e.target.dataset.status;
                this.updateOrderStatus(orderId, newStatus);
            }
            
            // View order details
            if (e.target.classList.contains('view-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.viewOrderDetails(orderId);
            }
            
            // Print order
            if (e.target.classList.contains('print-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.printOrder(orderId);
            }
        });
        
        // Search and filter functionality
        document.addEventListener('input', (e) => {
            if (e.target.id === 'orderSearch') {
                this.searchOrders(e.target.value);
            }
        });
        
        document.addEventListener('change', (e) => {
            if (e.target.id === 'statusFilter' || e.target.id === 'dateFilter') {
                this.filterOrders();
            }
        });
    }
    
    loadOrderData() {
        const savedOrders = localStorage.getItem('pos_orders');
        if (savedOrders) {
            this.orders = JSON.parse(savedOrders);
        } else {
            // Create some sample orders for demonstration
            this.createSampleOrders();
        }
        
        this.renderOrdersList();
        this.updateOrderStats();
    }
    
    createSampleOrders() {
        const sampleOrders = [
            {
                id: 'ORD001',
                orderNumber: 1,
                customerName: 'राजेश कुमार',
                customerPhone: '9876543210',
                items: [
                    { code: 12, name: 'Chai', price: 10, quantity: 2, total: 20 },
                    { code: 9, name: 'Aloo Paratha', price: 40, quantity: 1, total: 40 }
                ],
                totalAmount: 60,
                paymentMethod: 'Cash',
                paymentStatus: 'Paid',
                orderStatus: 'completed',
                orderType: 'manual',
                timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
                completedAt: new Date(Date.now() - 3300000).toISOString(),
                notes: 'Regular customer'
            },
            {
                id: 'ORD002',
                orderNumber: 2,
                customerName: 'सुनीता शर्मा',
                customerPhone: '8765432109',
                items: [
                    { code: 16, name: 'Cold Coffee', price: 80, quantity: 1, total: 80 },
                    { code: 24, name: 'Pav Bhaji', price: 50, quantity: 1, total: 50 }
                ],
                totalAmount: 130,
                paymentMethod: 'UPI',
                paymentStatus: 'Paid',
                orderStatus: 'ready',
                orderType: 'voice',
                timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
                voiceOrder: true,
                notes: 'Voice order - Extra spicy pav bhaji'
            },
            {
                id: 'ORD003',
                orderNumber: 3,
                customerName: 'मोहन लाल',
                customerPhone: '7654321098',
                items: [
                    { code: 52, name: 'Advance', price: 20, quantity: 1, total: 20 }
                ],
                totalAmount: 20,
                paymentMethod: 'Balance',
                paymentStatus: 'Pending',
                orderStatus: 'processing',
                orderType: 'manual',
                timestamp: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
                notes: 'Customer has balance account'
            }
        ];
        
        this.orders = sampleOrders;
        this.saveOrderData();
    }
    
    saveOrderData() {
        localStorage.setItem('pos_orders', JSON.stringify(this.orders));
    }
    
    addOrder(orderData) {
        const orderId = 'ORD' + Date.now().toString().slice(-6);
        const orderNumber = this.getNextOrderNumber();
        
        const order = {
            id: orderId,
            orderNumber: orderNumber,
            customerName: orderData.customerName,
            customerPhone: orderData.customerPhone || '',
            items: orderData.orders || orderData.items,
            totalAmount: orderData.totalAmount,
            paymentMethod: orderData.paymentMethod,
            paymentStatus: orderData.paymentStatus,
            orderStatus: this.orderStatuses.PENDING,
            orderType: orderData.orderType || 'manual',
            timestamp: new Date().toISOString(),
            voiceOrder: orderData.voiceOrder || false,
            notes: orderData.notes || ''
        };
        
        this.orders.unshift(order); // Add to beginning of array
        this.saveOrderData();
        this.renderOrdersList();
        this.updateOrderStats();
        
        // Show notification
        this.showNotification(`Order ${orderId} created successfully!`, 'success');
        
        return order;
    }
    
    getNextOrderNumber() {
        if (this.orders.length === 0) return 1;
        return Math.max(...this.orders.map(o => o.orderNumber || 0)) + 1;
    }
    
    updateOrderStatus(orderId, newStatus) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return false;
        
        const oldStatus = order.orderStatus;
        order.orderStatus = newStatus;
        
        // Add timestamp for status changes
        const now = new Date().toISOString();
        if (newStatus === this.orderStatuses.COMPLETED) {
            order.completedAt = now;
        } else if (newStatus === this.orderStatuses.READY) {
            order.readyAt = now;
        } else if (newStatus === this.orderStatuses.PROCESSING) {
            order.processingAt = now;
        } else if (newStatus === this.orderStatuses.CANCELLED) {
            order.cancelledAt = now;
        }
        
        order.lastUpdated = now;
        
        this.saveOrderData();
        this.renderOrdersList();
        this.updateOrderStats();
        
        this.showNotification(`Order ${orderId} status updated: ${oldStatus} → ${newStatus}`, 'success');
        
        return true;
    }
    
    searchOrders(query) {
        if (!query.trim()) {
            this.renderOrdersList();
            return;
        }
        
        const searchTerm = query.toLowerCase();
        const filteredOrders = this.orders.filter(order => 
            order.id.toLowerCase().includes(searchTerm) ||
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.customerPhone.includes(searchTerm) ||
            order.items.some(item => item.name.toLowerCase().includes(searchTerm)) ||
            order.notes.toLowerCase().includes(searchTerm)
        );
        
        this.renderOrdersList(filteredOrders);
    }
    
    filterOrders() {
        const statusFilter = document.getElementById('statusFilter')?.value;
        const dateFilter = document.getElementById('dateFilter')?.value;
        
        let filteredOrders = [...this.orders];
        
        // Filter by status
        if (statusFilter && statusFilter !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.orderStatus === statusFilter);
        }
        
        // Filter by date
        if (dateFilter) {
            const filterDate = new Date(dateFilter);
            const filterDateStr = filterDate.toISOString().split('T')[0];
            
            filteredOrders = filteredOrders.filter(order => {
                const orderDateStr = new Date(order.timestamp).toISOString().split('T')[0];
                return orderDateStr === filterDateStr;
            });
        }
        
        this.renderOrdersList(filteredOrders);
    }
    
    renderOrdersList(ordersToShow = null) {
        const ordersList = document.getElementById('ordersList');
        if (!ordersList) return;
        
        const orders = ordersToShow || this.orders;
        
        if (orders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No orders found</p>
                    <p class="text-muted">Orders will appear here when customers place them</p>
                </div>
            `;
            return;
        }
        
        ordersList.innerHTML = orders.map(order => this.createOrderCard(order)).join('');
    }
    
    createOrderCard(order) {
        const statusClass = this.getStatusClass(order.orderStatus);
        const statusIcon = this.getStatusIcon(order.orderStatus);
        const timeAgo = this.getTimeAgo(order.timestamp);
        
        return `
            <div class="order-card ${statusClass}" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-info">
                        <h4>#${order.id} ${order.voiceOrder ? '🎤' : '📝'}</h4>
                        <div class="order-meta">
                            <span class="customer-name">${order.customerName}</span>
                            ${order.customerPhone ? `<span class="customer-phone">📞 ${order.customerPhone}</span>` : ''}
                        </div>
                        <div class="order-time">
                            <i class="fas fa-clock"></i> ${timeAgo}
                            ${order.completedAt ? `<span class="completed-time">Completed: ${this.getTimeAgo(order.completedAt)}</span>` : ''}
                        </div>
                    </div>
                    <div class="order-status">
                        <span class="status-badge ${order.orderStatus}">
                            <i class="${statusIcon}"></i>
                            ${order.orderStatus.toUpperCase()}
                        </span>
                        <div class="order-total">₹${order.totalAmount}</div>
                    </div>
                </div>
                
                <div class="order-items">
                    <strong>Items:</strong>
                    <div class="items-list">
                        ${order.items.map(item => `
                            <span class="item-tag">
                                ${item.quantity}x ${item.name} 
                                <small>(₹${item.total})</small>
                            </span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="order-payment">
                    <span class="payment-method">
                        <i class="fas fa-credit-card"></i> ${order.paymentMethod}
                    </span>
                    <span class="payment-status ${order.paymentStatus.toLowerCase()}">
                        ${order.paymentStatus}
                    </span>
                    ${order.notes ? `<div class="order-notes"><i class="fas fa-sticky-note"></i> ${order.notes}</div>` : ''}
                </div>
                
                <div class="order-actions">
                    <button class="btn btn-sm btn-primary view-order-btn" data-order-id="${order.id}">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                    <button class="btn btn-sm btn-secondary print-order-btn" data-order-id="${order.id}">
                        <i class="fas fa-print"></i> Print
                    </button>
                    
                    ${order.orderStatus !== 'completed' && order.orderStatus !== 'cancelled' ? `
                        <div class="status-actions">
                            ${order.orderStatus === 'pending' ? `
                                <button class="btn btn-sm btn-info status-update-btn" data-order-id="${order.id}" data-status="processing">
                                    <i class="fas fa-play"></i> Start
                                </button>
                            ` : ''}
                            
                            ${order.orderStatus === 'processing' ? `
                                <button class="btn btn-sm btn-success status-update-btn" data-order-id="${order.id}" data-status="ready">
                                    <i class="fas fa-check"></i> Ready
                                </button>
                            ` : ''}
                            
                            ${order.orderStatus === 'ready' ? `
                                <button class="btn btn-sm btn-success status-update-btn" data-order-id="${order.id}" data-status="completed">
                                    <i class="fas fa-check-double"></i> Complete
                                </button>
                            ` : ''}
                            
                            <button class="btn btn-sm btn-danger status-update-btn" data-order-id="${order.id}" data-status="cancelled">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
    
    getStatusClass(status) {
        const classes = {
            pending: 'status-pending',
            processing: 'status-processing',
            ready: 'status-ready',
            completed: 'status-completed',
            cancelled: 'status-cancelled'
        };
        return classes[status] || '';
    }
    
    getStatusIcon(status) {
        const icons = {
            pending: 'fas fa-clock',
            processing: 'fas fa-spinner fa-spin',
            ready: 'fas fa-bell',
            completed: 'fas fa-check-circle',
            cancelled: 'fas fa-times-circle'
        };
        return icons[status] || 'fas fa-question-circle';
    }
    
    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffMs = now - time;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        
        return time.toLocaleDateString('en-IN');
    }
    
    updateOrderStats() {
        const stats = this.calculateOrderStats();
        
        // Update UI elements if they exist
        const updates = {
            totalOrders: stats.total,
            pendingOrders: stats.pending,
            processingOrders: stats.processing,
            readyOrders: stats.ready,
            completedOrders: stats.completed,
            cancelledOrders: stats.cancelled,
            todayRevenue: `₹${stats.todayRevenue}`,
            averageOrderValue: `₹${stats.averageOrderValue}`
        };
        
        Object.keys(updates).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = updates[id];
            }
        });
    }
    
    calculateOrderStats() {
        const today = new Date().toISOString().split('T')[0];
        const todayOrders = this.orders.filter(order => 
            new Date(order.timestamp).toISOString().split('T')[0] === today
        );
        
        const stats = {
            total: this.orders.length,
            pending: this.orders.filter(o => o.orderStatus === 'pending').length,
            processing: this.orders.filter(o => o.orderStatus === 'processing').length,
            ready: this.orders.filter(o => o.orderStatus === 'ready').length,
            completed: this.orders.filter(o => o.orderStatus === 'completed').length,
            cancelled: this.orders.filter(o => o.orderStatus === 'cancelled').length,
            todayRevenue: todayOrders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? o.totalAmount : 0), 0),
            averageOrderValue: this.orders.length > 0 ? 
                Math.round(this.orders.reduce((sum, o) => sum + o.totalAmount, 0) / this.orders.length) : 0
        };
        
        return stats;
    }
    
    viewOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        // Create detailed order view modal
        const modalContent = this.createOrderDetailsModal(order);
        this.showModal('Order Details', modalContent);
    }
    
    createOrderDetailsModal(order) {
        return `
            <div class="order-details-modal">
                <div class="order-summary">
                    <div class="detail-row">
                        <span class="label">Order ID:</span>
                        <span class="value">#${order.id} ${order.voiceOrder ? '🎤 Voice Order' : '📝 Manual Order'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Customer:</span>
                        <span class="value">${order.customerName} ${order.customerPhone ? `(${order.customerPhone})` : ''}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Order Time:</span>
                        <span class="value">${new Date(order.timestamp).toLocaleString('en-IN')}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Status:</span>
                        <span class="value status-badge ${order.orderStatus}">
                            <i class="${this.getStatusIcon(order.orderStatus)}"></i>
                            ${order.orderStatus.toUpperCase()}
                        </span>
                    </div>
                </div>
                
                <div class="items-detail">
                    <h4>Order Items:</h4>
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.quantity}</td>
                                    <td>₹${item.price}</td>
                                    <td>₹${item.total}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colspan="3">Total Amount:</th>
                                <th>₹${order.totalAmount}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                
                <div class="payment-detail">
                    <h4>Payment Information:</h4>
                    <div class="detail-row">
                        <span class="label">Payment Method:</span>
                        <span class="value">${order.paymentMethod}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Payment Status:</span>
                        <span class="value payment-status ${order.paymentStatus.toLowerCase()}">${order.paymentStatus}</span>
                    </div>
                </div>
                
                ${order.notes ? `
                    <div class="notes-section">
                        <h4>Notes:</h4>
                        <p class="order-notes">${order.notes}</p>
                    </div>
                ` : ''}
                
                <div class="action-buttons">
                    <button class="btn btn-primary print-order-btn" data-order-id="${order.id}">
                        <i class="fas fa-print"></i> Print Order
                    </button>
                </div>
            </div>
        `;
    }
    
    printOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        const printContent = this.generatePrintContent(order);
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    }
    
    generatePrintContent(order) {
        return `
            <html>
            <head>
                <title>Order Receipt - ${order.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; font-size: 14px; }
                    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                    .order-info { margin-bottom: 20px; }
                    .order-info div { margin: 5px 0; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .total-row { font-weight: bold; background-color: #f9f9f9; }
                    .footer { text-align: center; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; }
                    .status { padding: 4px 8px; border-radius: 4px; font-weight: bold; }
                    .status.pending { background-color: #fff3cd; color: #856404; }
                    .status.processing { background-color: #cce7ff; color: #004085; }
                    .status.ready { background-color: #d4edda; color: #155724; }
                    .status.completed { background-color: #d1ecf1; color: #0c5460; }
                    .status.cancelled { background-color: #f8d7da; color: #721c24; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🏪 VRIDDH BILLING</h1>
                    <p>हर आवाज़ से होगी वृद्धि</p>
                    <h2>Order Receipt</h2>
                </div>
                
                <div class="order-info">
                    <div><strong>Order ID:</strong> #${order.id} ${order.voiceOrder ? '🎤 (Voice Order)' : ''}</div>
                    <div><strong>Customer:</strong> ${order.customerName}</div>
                    ${order.customerPhone ? `<div><strong>Phone:</strong> ${order.customerPhone}</div>` : ''}
                    <div><strong>Date & Time:</strong> ${new Date(order.timestamp).toLocaleString('en-IN')}</div>
                    <div><strong>Status:</strong> <span class="status ${order.orderStatus}">${order.orderStatus.toUpperCase()}</span></div>
                    ${order.completedAt ? `<div><strong>Completed At:</strong> ${new Date(order.completedAt).toLocaleString('en-IN')}</div>` : ''}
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
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>₹${item.price}</td>
                                <td>₹${item.total}</td>
                            </tr>
                        `).join('')}
                        <tr class="total-row">
                            <td colspan="3"><strong>Total Amount:</strong></td>
                            <td><strong>₹${order.totalAmount}</strong></td>
                        </tr>
                    </tbody>
                </table>
                
                <div class="order-info">
                    <div><strong>Payment Method:</strong> ${order.paymentMethod}</div>
                    <div><strong>Payment Status:</strong> ${order.paymentStatus}</div>
                    ${order.notes ? `<div><strong>Notes:</strong> ${order.notes}</div>` : ''}
                </div>
                
                <div class="footer">
                    <p>Thank you for your business!</p>
                    <p>धन्यवाद! आपका स्वागत है!</p>
                    <p><small>Generated on: ${new Date().toLocaleString('en-IN')}</small></p>
                </div>
            </body>
            </html>
        `;
    }
    
    showModal(title, content) {
        // Create modal if it doesn't exist
        let modal = document.getElementById('orderTrackingModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'orderTrackingModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content large">
                    <div class="modal-header">
                        <h3 id="modalTitle">${title}</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body" id="modalBody">
                        ${content}
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Add close functionality
            modal.querySelector('.modal-close').addEventListener('click', () => {
                modal.classList.remove('active');
            });
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        } else {
            modal.querySelector('#modalTitle').textContent = title;
            modal.querySelector('#modalBody').innerHTML = content;
        }
        
        modal.classList.add('active');
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else if (window.orderManager && typeof window.orderManager.showNotification === 'function') {
            window.orderManager.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
    
    // Get order statistics for dashboard
    getOrderStatistics() {
        return this.calculateOrderStats();
    }
    
    // Get orders by customer
    getOrdersByCustomer(customerName) {
        return this.orders.filter(order => 
            order.customerName.toLowerCase().includes(customerName.toLowerCase())
        );
    }
    
    // Get orders by date range
    getOrdersByDateRange(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        return this.orders.filter(order => {
            const orderDate = new Date(order.timestamp);
            return orderDate >= start && orderDate <= end;
        });
    }
    
    // Export orders data
    exportOrdersData(dateRange = null) {
        let ordersToExport = this.orders;
        
        if (dateRange) {
            ordersToExport = this.getOrdersByDateRange(dateRange.start, dateRange.end);
        }
        
        const data = {
            orders: ordersToExport,
            statistics: this.calculateOrderStats(),
            exportDate: new Date().toISOString(),
            totalOrders: ordersToExport.length
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `orders_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Orders data exported successfully', 'success');
    }
}

// Initialize order tracking system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.orderTracker = new OrderTrackingSystem();
    
    // Initialize order tracking page if it exists
    if (document.getElementById('ordersList')) {
        window.orderTracker.initializeOrderTracking();
    }
});

// Additional initialization for order tracking page
if (typeof orderTracker !== 'undefined') {
    orderTracker.initializeOrderTracking = function() {
        // Set up event listeners for search and filters
        const orderSearch = document.getElementById('orderSearch');
        const statusFilter = document.getElementById('statusFilter');
        const dateFilter = document.getElementById('dateFilter');
        
        if (orderSearch) {
            orderSearch.addEventListener('input', (e) => {
                this.searchOrders(e.target.value);
            });
        }
        
        if (statusFilter) {
            statusFilter.addEventListener('change', () => {
                this.filterOrders();
            });
        }
        
        if (dateFilter) {
            dateFilter.addEventListener('change', () => {
                this.filterOrders();
            });
        }
        
        // Set up event delegation for order actions
        const ordersList = document.getElementById('ordersList');
        if (ordersList) {
            ordersList.addEventListener('click', (e) => {
                const orderId = e.target.getAttribute('data-order-id');
                if (!orderId) return;
                
                if (e.target.classList.contains('status-update-btn')) {
                    const newStatus = e.target.getAttribute('data-status');
                    this.updateOrderStatus(orderId, newStatus);
                } else if (e.target.classList.contains('print-order-btn')) {
                    this.printOrder(orderId);
                } else if (e.target.classList.contains('view-order-btn')) {
                    this.viewOrderDetails(orderId);
                }
            });
        }
        
        // Initial render
        this.updateOrderStats();
        this.renderOrdersList();
    };
}
