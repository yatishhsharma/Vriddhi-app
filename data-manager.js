/**
 * Centralized Data Management System
 * Handles all data storage, retrieval, and synchronization across the application
 */

class DataManager {
    constructor() {
        this.storagePrefix = 'vriddhi_pos_';
        this.eventListeners = {};
        this.init();
    }

    init() {
        console.log('DataManager initialized');
        this.initializeDefaultData();
    }

    // Initialize default data structure
    initializeDefaultData() {
        const defaultData = {
            customers: {},
            orders: {},
            balances: {},
            payments: {},
            bills: {},
            products: {},
            settings: {
                shopName: 'Vriddhi POS',
                email: '',
                driveSync: false,
                language: 'en',
                theme: 'light'
            },
            stats: {
                totalSales: 0,
                totalOrders: 0,
                totalCustomers: 0,
                todaySales: 0,
                todayOrders: 0
            }
        };

        // Only set default data if no data exists
        Object.keys(defaultData).forEach(key => {
            if (!this.getData(key)) {
                this.setData(key, defaultData[key]);
            }
        });
    }

    // Core data operations
    setData(key, data) {
        try {
            const storageKey = this.storagePrefix + key;
            localStorage.setItem(storageKey, JSON.stringify(data));
            this.triggerDataChange(key, data);
            console.log(`Data saved: ${key}`, data);
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    getData(key) {
        try {
            const storageKey = this.storagePrefix + key;
            const data = localStorage.getItem(storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error retrieving data:', error);
            return null;
        }
    }

    // Customer management
    addCustomer(customerData) {
        const customers = this.getData('customers') || {};
        const customerId = this.generateId('CUST');
        
        const customer = {
            id: customerId,
            name: customerData.name,
            phone: customerData.phone || '',
            address: customerData.address || '',
            balance: customerData.balance || 0,
            creditLimit: customerData.creditLimit || 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        customers[customerId] = customer;
        this.setData('customers', customers);
        this.updateStats();
        return customer;
    }

    updateCustomer(customerId, updateData) {
        const customers = this.getData('customers') || {};
        if (customers[customerId]) {
            customers[customerId] = {
                ...customers[customerId],
                ...updateData,
                updatedAt: new Date().toISOString()
            };
            this.setData('customers', customers);
            return customers[customerId];
        }
        return null;
    }

    getCustomer(customerId) {
        const customers = this.getData('customers') || {};
        return customers[customerId] || null;
    }

    getAllCustomers() {
        return this.getData('customers') || {};
    }

    // Order management
    addOrder(orderData) {
        const orders = this.getData('orders') || {};
        const orderId = this.generateId('ORDER');
        
        const order = {
            id: orderId,
            customerId: orderData.customerId,
            customerName: orderData.customerName,
            items: orderData.items || [],
            totalAmount: orderData.totalAmount || 0,
            paymentMethod: orderData.paymentMethod || 'Cash',
            paymentStatus: orderData.paymentStatus || 'Paid',
            status: orderData.status || 'Completed',
            createdAt: new Date().toISOString(),
            date: new Date().toISOString().split('T')[0]
        };

        orders[orderId] = order;
        this.setData('orders', orders);
        
        // Update customer balance if payment is pending
        if (order.paymentStatus === 'Pending') {
            this.updateCustomerBalance(order.customerId || order.customerName, order.totalAmount, 'debit');
        }
        
        this.updateStats();
        return order;
    }

    getAllOrders() {
        return this.getData('orders') || {};
    }

    getOrdersByDate(date) {
        const orders = this.getAllOrders();
        return Object.values(orders).filter(order => order.date === date);
    }

    // Balance management
    updateCustomerBalance(customerId, amount, type) {
        const balances = this.getData('balances') || {};
        
        if (!balances[customerId]) {
            balances[customerId] = {
                customerId: customerId,
                customerName: customerId, // Will be updated if customer exists
                balance: 0,
                transactions: []
            };
        }

        const transaction = {
            id: this.generateId('TXN'),
            amount: amount,
            type: type, // 'credit' or 'debit'
            description: type === 'credit' ? 'Payment received' : 'Order placed',
            timestamp: new Date().toISOString()
        };

        if (type === 'credit') {
            balances[customerId].balance += amount;
        } else {
            balances[customerId].balance -= amount;
        }

        balances[customerId].transactions.push(transaction);
        this.setData('balances', balances);
        
        return balances[customerId];
    }

    getCustomerBalance(customerId) {
        const balances = this.getData('balances') || {};
        return balances[customerId] || { balance: 0, transactions: [] };
    }

    getAllBalances() {
        return this.getData('balances') || {};
    }

    // Payment management
    addPayment(paymentData) {
        const payments = this.getData('payments') || {};
        const paymentId = this.generateId('PAY');
        
        const payment = {
            id: paymentId,
            customerId: paymentData.customerId,
            customerName: paymentData.customerName,
            amount: paymentData.amount,
            method: paymentData.method || 'Cash',
            notes: paymentData.notes || '',
            createdAt: new Date().toISOString(),
            date: new Date().toISOString().split('T')[0]
        };

        payments[paymentId] = payment;
        this.setData('payments', payments);
        
        // Update customer balance
        this.updateCustomerBalance(payment.customerId || payment.customerName, payment.amount, 'credit');
        
        return payment;
    }

    getAllPayments() {
        return this.getData('payments') || {};
    }

    // Bills management
    addBill(billData) {
        const bills = this.getData('bills') || {};
        const billId = this.generateId('BILL');
        
        const bill = {
            id: billId,
            orderId: billData.orderId,
            customerId: billData.customerId,
            customerName: billData.customerName,
            items: billData.items || [],
            totalAmount: billData.totalAmount || 0,
            paymentMethod: billData.paymentMethod,
            paymentStatus: billData.paymentStatus,
            createdAt: new Date().toISOString(),
            date: new Date().toISOString().split('T')[0]
        };

        bills[billId] = bill;
        this.setData('bills', bills);
        
        return bill;
    }

    getAllBills() {
        return this.getData('bills') || {};
    }

    getRecentBills(limit = 10) {
        const bills = this.getAllBills();
        return Object.values(bills)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limit);
    }

    // Statistics update
    updateStats() {
        const orders = this.getAllOrders();
        const customers = this.getAllCustomers();
        const today = new Date().toISOString().split('T')[0];
        
        const todayOrders = Object.values(orders).filter(order => order.date === today);
        const todaySales = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0);
        
        const stats = {
            totalSales: Object.values(orders).reduce((sum, order) => sum + order.totalAmount, 0),
            totalOrders: Object.keys(orders).length,
            totalCustomers: Object.keys(customers).length,
            todaySales: todaySales,
            todayOrders: todayOrders.length
        };

        this.setData('stats', stats);
        return stats;
    }

    getStats() {
        return this.getData('stats') || {
            totalSales: 0,
            totalOrders: 0,
            totalCustomers: 0,
            todaySales: 0,
            todayOrders: 0
        };
    }

    // Utility functions
    generateId(prefix) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `${prefix}_${timestamp}_${random}`;
    }

    // Search functionality
    searchCustomers(query) {
        const customers = this.getAllCustomers();
        const queryLower = query.toLowerCase();
        
        return Object.values(customers).filter(customer => 
            customer.name.toLowerCase().includes(queryLower) ||
            customer.phone.includes(query) ||
            customer.address.toLowerCase().includes(queryLower)
        );
    }

    searchOrders(query) {
        const orders = this.getAllOrders();
        const queryLower = query.toLowerCase();
        
        return Object.values(orders).filter(order => 
            order.customerName.toLowerCase().includes(queryLower) ||
            order.id.toLowerCase().includes(queryLower) ||
            order.items.some(item => item.name.toLowerCase().includes(queryLower))
        );
    }

    // Data synchronization events
    addEventListener(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }

    triggerDataChange(dataType, data) {
        const event = `${dataType}Changed`;
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                callback(data, dataType);
            });
        }
    }

    // Settings management
    updateSettings(settingsData) {
        const currentSettings = this.getData('settings') || {};
        const newSettings = { ...currentSettings, ...settingsData };
        this.setData('settings', newSettings);
        return newSettings;
    }

    getSettings() {
        return this.getData('settings') || {};
    }

    // Data export/import
    exportAllData() {
        const allData = {
            customers: this.getData('customers'),
            orders: this.getData('orders'),
            balances: this.getData('balances'),
            payments: this.getData('payments'),
            bills: this.getData('bills'),
            settings: this.getData('settings'),
            stats: this.getData('stats'),
            exportDate: new Date().toISOString()
        };
        
        return allData;
    }

    importData(importData) {
        try {
            Object.keys(importData).forEach(key => {
                if (key !== 'exportDate') {
                    this.setData(key, importData[key]);
                }
            });
            this.updateStats();
            console.log('Data imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // Reset functionality
    resetAllData() {
        try {
            // Get all keys from localStorage that belong to this app
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.storagePrefix)) {
                    keysToRemove.push(key);
                }
            }
            
            // Remove all app data
            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
            });
            
            // Reinitialize default data
            this.initializeDefaultData();
            
            console.log('All data reset successfully');
            return true;
        } catch (error) {
            console.error('Error resetting data:', error);
            return false;
        }
    }

    // Google Drive integration placeholder
    async syncToGoogleDrive() {
        // This will be implemented with Google Drive API
        console.log('Google Drive sync not yet implemented');
        return false;
    }

    async restoreFromGoogleDrive() {
        // This will be implemented with Google Drive API
        console.log('Google Drive restore not yet implemented');
        return false;
    }
}

// Initialize the data manager
window.dataManager = new DataManager();