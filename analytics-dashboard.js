/**
 * Analytics Dashboard Controller
 * Handles UI interactions and data visualization for analytics page
 */

class AnalyticsDashboardController {
    constructor() {
        this.isInitialized = false;
        this.currentAnalytics = null;
    }
    
    initializeAnalyticsDashboard() {
        if (this.isInitialized) return;
        
        // Set default dates
        this.setDefaultDates();
        
        // Load analytics data
        this.loadAnalyticsData();
        
        // Set up event listeners
        this.setupEventListeners();
        
        this.isInitialized = true;
        console.log('Analytics Dashboard initialized');
    }
    
    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString().split('T')[0];
            
        const startDateInput = document.getElementById('startDate');
        const endDateInput = document.getElementById('endDate');
        
        if (startDateInput) startDateInput.value = firstDayOfMonth;
        if (endDateInput) endDateInput.value = today;
    }
    
    setupEventListeners() {
        // Date inputs change handlers
        const startDate = document.getElementById('startDate');
        const endDate = document.getElementById('endDate');
        
        if (startDate) {
            startDate.addEventListener('change', () => this.loadAnalyticsData());
        }
        if (endDate) {
            endDate.addEventListener('change', () => this.loadAnalyticsData());
        }
    }
    
    loadAnalyticsData() {
        try {
            // Get date range from inputs
            const startDate = document.getElementById('startDate')?.value;
            const endDate = document.getElementById('endDate')?.value;
            
            // Generate mock analytics data if no external system is available
            this.currentAnalytics = this.generateMockAnalytics(startDate, endDate);
            
            // Update UI
            this.updateOverviewCards();
            this.updateTopProducts();
            this.updateTopCustomers();
            this.updatePendingBalances();
            this.updateBusinessInsights();
            
        } catch (error) {
            console.error('Error loading analytics data:', error);
            this.showError('Failed to load analytics data');
        }
    }
    
    generateMockAnalytics(startDate, endDate) {
        // Generate mock data for demonstration
        const totalOrders = 145;
        const totalRevenue = 15750;
        const totalCustomers = 65;
        const pendingAmount = 2340;
        
        return {
            overview: {
                totalOrders: totalOrders,
                totalRevenue: totalRevenue,
                totalCustomers: totalCustomers,
                pendingAmount: pendingAmount,
                averageOrderValue: totalRevenue / totalOrders,
                ordersPerCustomer: totalOrders / totalCustomers
            },
            financial: {
                netCashFlow: totalRevenue - pendingAmount,
                cashSales: 8500,
                upiSales: 7250,
                balanceSales: pendingAmount
            },
            products: {
                topProducts: [
                    { name: 'Chai', quantitySold: 89, timesOrdered: 45, category: 'beverages', totalRevenue: 890 },
                    { name: 'Muttur Rice', quantitySold: 34, timesOrdered: 25, category: 'food', totalRevenue: 2040 },
                    { name: 'Paneer Paratha', quantitySold: 28, timesOrdered: 20, category: 'food', totalRevenue: 1540 },
                    { name: 'Regular Cigarette', quantitySold: 67, timesOrdered: 15, category: 'cigarettes', totalRevenue: 1340 },
                    { name: 'Veg Maggie', quantitySold: 22, timesOrdered: 18, category: 'food', totalRevenue: 770 }
                ]
            },
            customers: {
                topCustomers: [
                    { name: 'Rajesh Kumar', orderCount: 12, avgOrderValue: 145, revenue: 1740 },
                    { name: 'Priya Sharma', orderCount: 9, avgOrderValue: 120, revenue: 1080 },
                    { name: 'Amit Singh', orderCount: 8, avgOrderValue: 98, revenue: 784 },
                    { name: 'Sunita Devi', orderCount: 7, avgOrderValue: 156, revenue: 1092 },
                    { name: 'Ravi Gupta', orderCount: 6, avgOrderValue: 110, revenue: 660 }
                ],
                pendingBalanceCustomers: [
                    { name: 'Mohit Verma', phone: '9876543210', pendingAmount: 1250, lastTransaction: '2024-01-15' },
                    { name: 'Neha Agarwal', phone: '9876543211', pendingAmount: 890, lastTransaction: '2024-01-14' },
                    { name: 'Deepak Yadav', phone: '9876543212', pendingAmount: 670, lastTransaction: '2024-01-13' },
                    { name: 'Pooja Singh', phone: '9876543213', pendingAmount: 450, lastTransaction: '2024-01-12' }
                ],
                totalPendingBalance: pendingAmount
            }
        };
    }
    
    updateOverviewCards() {
        if (!this.currentAnalytics) return;
        
        const overview = this.currentAnalytics.overview;
        
        // Update overview cards
        this.updateElement('totalOrdersAnalytics', overview.totalOrders || 0);
        this.updateElement('totalRevenueAnalytics', `₹${Math.round(overview.totalRevenue || 0)}`);
        this.updateElement('totalCustomersAnalytics', overview.totalCustomers || 0);
        this.updateElement('pendingAmountAnalytics', `₹${Math.round(overview.pendingAmount || 0)}`);
    }
    
    updateTopProducts() {
        const container = document.getElementById('topProductsList');
        if (!container || !this.currentAnalytics) return;
        
        const topProducts = this.currentAnalytics.products.topProducts || [];
        
        if (topProducts.length === 0) {
            container.innerHTML = '<div class="loading">No product data available</div>';
            return;
        }
        
        container.innerHTML = topProducts.slice(0, 5).map((product, index) => `
            <div class="product-item">
                <div class="item-info">
                    <div class="item-name">#${index + 1} ${product.name}</div>
                    <div class="item-details">
                        Sold: ${product.quantitySold} units | 
                        Orders: ${product.timesOrdered} | 
                        Category: ${product.category}
                    </div>
                </div>
                <div class="item-value">₹${Math.round(product.totalRevenue)}</div>
            </div>
        `).join('');
    }
    
    updateTopCustomers() {
        const container = document.getElementById('topCustomersList');
        if (!container || !this.currentAnalytics) return;
        
        const topCustomers = this.currentAnalytics.customers.topCustomers || [];
        
        if (topCustomers.length === 0) {
            container.innerHTML = '<div class="loading">No customer data available</div>';
            return;
        }
        
        container.innerHTML = topCustomers.slice(0, 5).map((customer, index) => `
            <div class="customer-item-analytics">
                <div class="item-info">
                    <div class="item-name">#${index + 1} ${customer.name}</div>
                    <div class="item-details">
                        ${customer.orderCount} orders | 
                        Avg: ₹${Math.round(customer.avgOrderValue)}
                    </div>
                </div>
                <div class="item-value">₹${Math.round(customer.revenue)}</div>
            </div>
        `).join('');
    }
    
    updatePendingBalances() {
        const container = document.getElementById('pendingBalancesList');
        if (!container || !this.currentAnalytics) return;
        
        const pendingCustomers = this.currentAnalytics.customers.pendingBalanceCustomers || [];
        
        if (pendingCustomers.length === 0) {
            container.innerHTML = '<div class="loading">No pending balances 🎉</div>';
            return;
        }
        
        container.innerHTML = pendingCustomers.slice(0, 8).map(customer => {
            const priority = customer.pendingAmount > 1000 ? 'high' : 
                           customer.pendingAmount > 500 ? 'medium' : 'low';
            const priorityClass = priority === 'high' ? ' high-priority' : '';
            
            return `
                <div class="pending-item${priorityClass}">
                    <div class="item-info">
                        <div class="item-name">${customer.name}</div>
                        <div class="item-details">
                            Phone: ${customer.phone || 'N/A'} | 
                            Last: ${customer.lastTransaction ? 
                                new Date(customer.lastTransaction).toLocaleDateString('en-IN') : 'N/A'}
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div class="item-value">₹${Math.round(customer.pendingAmount)}</div>
                        <div class="priority-badge ${priority}">${priority}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    updateBusinessInsights() {
        const container = document.getElementById('businessInsights');
        if (!container || !this.currentAnalytics) return;
        
        const insights = this.generateBusinessInsights();
        
        container.innerHTML = insights.map(insight => `
            <div class="insight-item">
                <i class="${insight.icon}"></i>
                <div>${insight.text}</div>
            </div>
        `).join('');
    }
    
    generateBusinessInsights() {
        if (!this.currentAnalytics) return [];
        
        const insights = [];
        const overview = this.currentAnalytics.overview;
        const financial = this.currentAnalytics.financial;
        const products = this.currentAnalytics.products;
        const customers = this.currentAnalytics.customers;
        
        // Revenue insights
        if (overview.totalRevenue > 0) {
            insights.push({
                icon: 'fas fa-chart-line',
                text: `Average order value is ₹${Math.round(overview.averageOrderValue)}. ${
                    overview.averageOrderValue > 100 ? 'Great performance!' : 
                    'Consider upselling strategies.'
                }`
            });
        }
        
        // Customer insights
        if (overview.ordersPerCustomer > 0) {
            insights.push({
                icon: 'fas fa-users',
                text: `Each customer places ${overview.ordersPerCustomer.toFixed(1)} orders on average. ${
                    overview.ordersPerCustomer > 2 ? 'Excellent customer loyalty!' :
                    'Focus on customer retention strategies.'
                }`
            });
        }
        
        // Cash flow insights
        if (financial.netCashFlow !== undefined) {
            insights.push({
                icon: financial.netCashFlow > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
                text: `Net cash flow is ${financial.netCashFlow >= 0 ? 'positive' : 'negative'} ₹${Math.abs(Math.round(financial.netCashFlow))}. ${
                    financial.netCashFlow > 0 ? 'Strong financial position!' : 'Monitor cash flow closely.'
                }`
            });
        }
        
        // Outstanding insights
        if (customers.totalPendingBalance > 0) {
            const collectionPercentage = (customers.totalPendingBalance / overview.totalRevenue * 100);
            insights.push({
                icon: 'fas fa-exclamation-triangle',
                text: `₹${Math.round(customers.totalPendingBalance)} pending from customers (${collectionPercentage.toFixed(1)}% of revenue). ${
                    collectionPercentage > 15 ? 'High collection priority!' : 'Manageable pending amount.'
                }`
            });
        }
        
        // Product insights
        if (products.topProducts && products.topProducts.length > 0) {
            const topProduct = products.topProducts[0];
            insights.push({
                icon: 'fas fa-star',
                text: `"${topProduct.name}" is your bestseller with ₹${Math.round(topProduct.totalRevenue)} revenue from ${topProduct.quantitySold} units sold.`
            });
        }
        
        // Payment method insights
        if (financial.cashSales && financial.upiSales) {
            const digitalRatio = financial.upiSales / (financial.cashSales + financial.upiSales) * 100;
            insights.push({
                icon: 'fas fa-mobile-alt',
                text: `${digitalRatio.toFixed(1)}% of payments are digital (UPI). ${
                    digitalRatio > 60 ? 'Great digital adoption!' : 
                    'Encourage more digital payments for better tracking.'
                }`
            });
        }
        
        return insights.slice(0, 6); // Limit to 6 insights
    }
    
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    showError(message) {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, 'error');
        } else {
            console.error(message);
        }
    }
}

// Global function for custom range export
function exportCustomRange() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    
    if (!startDate || !endDate) {
        if (window.app) {
            window.app.showNotification('Please select both start and end dates', 'warning');
        }
        return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
        if (window.app) {
            window.app.showNotification('Start date must be before end date', 'error');
        }
        return;
    }
    
    if (window.analyticsExport) {
        window.analyticsExport.exportCompleteAnalysis({
            start: startDate,
            end: endDate
        });
    } else {
        if (window.app) {
            window.app.showNotification('Analytics export system not available', 'error');
        }
    }
}

// Initialize analytics dashboard controller
document.addEventListener('DOMContentLoaded', () => {
    window.analyticsDashboard = new AnalyticsDashboardController();
});