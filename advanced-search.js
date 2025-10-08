/**
 * Advanced Search System
 * Comprehensive search functionality for customers, products, orders, and balances
 */

class AdvancedSearchSystem {
    constructor() {
        this.searchResults = [];
        this.currentFilters = {};
        this.isInitialized = false;
    }
    
    initializeSearchSystem() {
        if (this.isInitialized) return;
        
        this.setupEventListeners();
        this.updateSearchPlaceholder();
        this.isInitialized = true;
        console.log('Advanced Search System initialized');
    }
    
    setupEventListeners() {
        // Date range filter change
        const dateRangeFilter = document.getElementById('dateRangeFilter');
        if (dateRangeFilter) {
            dateRangeFilter.addEventListener('change', this.handleDateRangeChange.bind(this));
        }
        
        // Search input enter key
        const searchInput = document.getElementById('advancedSearchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performAdvancedSearch();
                }
            });
        }
        
        // Auto-search on filter changes
        ['searchType', 'balanceFilter', 'amountFilter'].forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.addEventListener('change', () => {
                    if (this.searchResults.length > 0) {
                        this.performAdvancedSearch();
                    }
                });
            }
        });
    }
    
    handleDateRangeChange() {
        const dateRange = document.getElementById('dateRangeFilter').value;
        const customRange = document.getElementById('customDateRange');
        
        if (dateRange === 'custom') {
            customRange.classList.remove('hidden');
        } else {
            customRange.classList.add('hidden');
        }
        
        // Auto-search if we have existing results
        if (this.searchResults.length > 0) {
            this.performAdvancedSearch();
        }
    }
    
    updateSearchPlaceholder() {
        const searchType = document.getElementById('searchType')?.value;
        const searchInput = document.getElementById('advancedSearchInput');
        
        if (!searchInput) return;
        
        const placeholders = {
            'all': 'Search customers, products, transactions...',
            'customers': 'Search by customer name, phone, address...',
            'products': 'Search by product name, category, code...',
            'orders': 'Search by order ID, customer, amount...',
            'pending-balance': 'Search customers with pending balances...',
            'credit-balance': 'Search customers with credit balances...'
        };
        
        searchInput.placeholder = placeholders[searchType] || placeholders['all'];
    }
    
    /**
     * Main search function
     */
    performAdvancedSearch() {
        const query = document.getElementById('advancedSearchInput')?.value.trim() || '';
        const searchType = document.getElementById('searchType')?.value || 'all';
        
        // Get filter criteria
        this.currentFilters = {
            balanceFilter: document.getElementById('balanceFilter')?.value || 'all',
            dateRangeFilter: document.getElementById('dateRangeFilter')?.value || 'all',
            amountFilter: document.getElementById('amountFilter')?.value || 'all',
            startDate: document.getElementById('startDateSearch')?.value || '',
            endDate: document.getElementById('endDateSearch')?.value || ''
        };
        
        // Perform search based on type
        let results = [];
        
        switch (searchType) {
            case 'customers':
                results = this.searchCustomers(query);
                break;
            case 'products':
                results = this.searchProducts(query);
                break;
            case 'orders':
                results = this.searchOrders(query);
                break;
            case 'pending-balance':
                results = this.searchPendingBalances(query);
                break;
            case 'credit-balance':
                results = this.searchCreditBalances(query);
                break;
            default:
                results = this.searchAll(query);
        }
        
        // Apply filters
        results = this.applyFilters(results);
        
        // Display results
        this.displaySearchResults(results, query, searchType);
        this.searchResults = results;
    }
    
    /**
     * Search functions for different data types
     */
    searchCustomers(query) {
        const customers = this.getCustomersData();
        const results = [];
        
        customers.forEach(customer => {
            const searchText = `${customer.name} ${customer.phone || ''} ${customer.address || ''}`.toLowerCase();
            if (!query || searchText.includes(query.toLowerCase())) {
                results.push({
                    type: 'customer',
                    data: customer,
                    title: customer.name,
                    subtitle: `Phone: ${customer.phone || 'N/A'} | Balance: ₹${customer.balance || 0}`,
                    details: {
                        balance: customer.balance || 0,
                        phone: customer.phone,
                        address: customer.address,
                        lastTransaction: customer.lastTransaction,
                        totalTransactions: customer.transactions?.length || 0
                    }
                });
            }
        });
        
        return results;
    }
    
    searchProducts(query) {
        const products = this.getProductsData();
        const results = [];
        
        Object.entries(products).forEach(([code, product]) => {
            const searchText = `${product.name} ${product.category || ''} ${code}`.toLowerCase();
            if (!query || searchText.includes(query.toLowerCase())) {
                results.push({
                    type: 'product',
                    data: product,
                    title: product.name,
                    subtitle: `Code: ${code} | Category: ${product.category} | Price: ₹${product.price}`,
                    details: {
                        code: code,
                        price: product.price,
                        category: product.category
                    }
                });
            }
        });
        
        return results;
    }
    
    searchOrders(query) {
        const orders = this.getOrdersData();
        const results = [];
        
        orders.forEach(order => {
            const itemsText = order.items?.map(item => item.name).join(' ') || '';
            const searchText = `${order.id || ''} ${order.customerName || ''} ${itemsText} ${order.totalAmount || ''}`.toLowerCase();
            
            if (!query || searchText.includes(query.toLowerCase())) {
                results.push({
                    type: 'order',
                    data: order,
                    title: `Order ${order.id}`,
                    subtitle: `Customer: ${order.customerName || 'Walk-in'} | Amount: ₹${order.totalAmount || 0} | Status: ${order.orderStatus || order.paymentStatus}`,
                    details: {
                        amount: order.totalAmount || 0,
                        customer: order.customerName,
                        timestamp: order.timestamp,
                        status: order.orderStatus || order.paymentStatus,
                        items: order.items?.length || 0
                    }
                });
            }
        });
        
        return results.sort((a, b) => new Date(b.data.timestamp) - new Date(a.data.timestamp));
    }
    
    searchPendingBalances(query) {
        const customers = this.getCustomersData();
        const results = [];
        
        customers.forEach(customer => {
            if (customer.balance < 0) {
                const searchText = `${customer.name} ${customer.phone || ''}`.toLowerCase();
                if (!query || searchText.includes(query.toLowerCase())) {
                    results.push({
                        type: 'pending-balance',
                        data: customer,
                        title: customer.name,
                        subtitle: `Pending: ₹${Math.abs(customer.balance)} | Phone: ${customer.phone || 'N/A'}`,
                        details: {
                            balance: customer.balance,
                            pendingAmount: Math.abs(customer.balance),
                            phone: customer.phone,
                            lastTransaction: customer.lastTransaction,
                            priority: Math.abs(customer.balance) > 1000 ? 'High' : Math.abs(customer.balance) > 500 ? 'Medium' : 'Low'
                        }
                    });
                }
            }
        });
        
        return results.sort((a, b) => Math.abs(b.data.balance) - Math.abs(a.data.balance));
    }
    
    searchCreditBalances(query) {
        const customers = this.getCustomersData();
        const results = [];
        
        customers.forEach(customer => {
            if (customer.balance > 0) {
                const searchText = `${customer.name} ${customer.phone || ''}`.toLowerCase();
                if (!query || searchText.includes(query.toLowerCase())) {
                    results.push({
                        type: 'credit-balance',
                        data: customer,
                        title: customer.name,
                        subtitle: `Credit: ₹${customer.balance} | Phone: ${customer.phone || 'N/A'}`,
                        details: {
                            balance: customer.balance,
                            creditAmount: customer.balance,
                            phone: customer.phone,
                            lastTransaction: customer.lastTransaction
                        }
                    });
                }
            }
        });
        
        return results.sort((a, b) => b.data.balance - a.data.balance);
    }
    
    searchAll(query) {
        const results = [];
        
        // Search all categories
        results.push(...this.searchCustomers(query));
        results.push(...this.searchProducts(query));
        results.push(...this.searchOrders(query));
        
        return results;
    }
    
    /**
     * Apply filters to search results
     */
    applyFilters(results) {
        let filteredResults = [...results];
        
        // Balance filter
        if (this.currentFilters.balanceFilter !== 'all') {
            filteredResults = filteredResults.filter(result => {
                if (result.type === 'customer' || result.type === 'pending-balance' || result.type === 'credit-balance') {
                    const balance = result.data.balance || 0;
                    switch (this.currentFilters.balanceFilter) {
                        case 'positive': return balance > 0;
                        case 'negative': return balance < 0;
                        case 'zero': return balance === 0;
                        default: return true;
                    }
                }
                return true;
            });
        }
        
        // Amount filter
        if (this.currentFilters.amountFilter !== 'all') {
            filteredResults = filteredResults.filter(result => {
                let amount = 0;
                if (result.type === 'customer' || result.type === 'pending-balance' || result.type === 'credit-balance') {
                    amount = Math.abs(result.data.balance || 0);
                } else if (result.type === 'order') {
                    amount = result.data.totalAmount || 0;
                } else if (result.type === 'product') {
                    amount = result.data.price || 0;
                }
                
                switch (this.currentFilters.amountFilter) {
                    case '0-100': return amount >= 0 && amount <= 100;
                    case '100-500': return amount > 100 && amount <= 500;
                    case '500-1000': return amount > 500 && amount <= 1000;
                    case '1000+': return amount > 1000;
                    default: return true;
                }
            });
        }
        
        // Date filter
        if (this.currentFilters.dateRangeFilter !== 'all') {
            filteredResults = filteredResults.filter(result => {
                const timestamp = result.data.timestamp || result.data.lastTransaction;
                if (!timestamp) return false;
                
                const date = new Date(timestamp);
                const now = new Date();
                
                switch (this.currentFilters.dateRangeFilter) {
                    case 'today':
                        return date.toDateString() === now.toDateString();
                    case 'week':
                        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                        return date >= weekAgo;
                    case 'month':
                        const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
                        return date >= monthAgo;
                    case 'custom':
                        if (this.currentFilters.startDate && this.currentFilters.endDate) {
                            const startDate = new Date(this.currentFilters.startDate);
                            const endDate = new Date(this.currentFilters.endDate);
                            endDate.setHours(23, 59, 59, 999);
                            return date >= startDate && date <= endDate;
                        }
                        return true;
                    default:
                        return true;
                }
            });
        }
        
        return filteredResults;
    }
    
    /**
     * Display search results
     */
    displaySearchResults(results, query, searchType) {
        const container = document.getElementById('searchResultsContainer');
        const resultsCount = document.getElementById('resultsCount');
        const resultsTitle = document.getElementById('resultsTitle');
        
        if (!container) return;
        
        // Update count and title
        if (resultsCount) resultsCount.textContent = results.length;
        if (resultsTitle) {
            const typeLabels = {
                'all': 'All Records',
                'customers': 'Customers',
                'products': 'Products',
                'orders': 'Orders',
                'pending-balance': 'Pending Balances',
                'credit-balance': 'Credit Balances'
            };
            resultsTitle.textContent = `${typeLabels[searchType] || 'Search Results'}${query ? ` for "${query}"` : ''}`;\n        }
        
        if (results.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No results found</h3>
                    <p>Try adjusting your search terms or filters</p>
                </div>
            `;
            return;
        }
        
        // Generate results HTML
        container.innerHTML = results.map(result => this.createResultHTML(result)).join('');
    }
    
    /**
     * Create HTML for individual result
     */
    createResultHTML(result) {
        const typeIcons = {
            'customer': 'fas fa-user',
            'product': 'fas fa-box',
            'order': 'fas fa-receipt',
            'pending-balance': 'fas fa-exclamation-triangle',
            'credit-balance': 'fas fa-arrow-up'
        };
        
        const typeColors = {
            'customer': '#3498db',
            'product': '#2ecc71',
            'order': '#f39c12',
            'pending-balance': '#e74c3c',
            'credit-balance': '#27ae60'
        };
        
        return `
            <div class="search-result-item" data-type="${result.type}">
                <div class="result-icon" style="background-color: ${typeColors[result.type]}">
                    <i class="${typeIcons[result.type]}"></i>
                </div>
                <div class="result-content">
                    <div class="result-title">${result.title}</div>
                    <div class="result-subtitle">${result.subtitle}</div>
                    ${this.generateResultDetails(result)}
                </div>
                <div class="result-actions">
                    ${this.generateResultActions(result)}
                </div>
            </div>
        `;
    }
    
    generateResultDetails(result) {
        const details = result.details;
        let detailsHTML = '<div class="result-details">';
        
        switch (result.type) {
            case 'customer':
                detailsHTML += `
                    <span class="detail-item">Transactions: ${details.totalTransactions}</span>
                    ${details.lastTransaction ? `<span class="detail-item">Last: ${new Date(details.lastTransaction).toLocaleDateString('en-IN')}</span>` : ''}
                `;
                break;
            case 'order':
                detailsHTML += `
                    <span class="detail-item">Items: ${details.items}</span>
                    <span class="detail-item">Date: ${new Date(details.timestamp).toLocaleDateString('en-IN')}</span>
                `;
                break;
            case 'pending-balance':
                detailsHTML += `
                    <span class="detail-item priority-${details.priority.toLowerCase()}">${details.priority} Priority</span>
                    ${details.lastTransaction ? `<span class="detail-item">Last: ${new Date(details.lastTransaction).toLocaleDateString('en-IN')}</span>` : ''}
                `;
                break;
        }
        
        detailsHTML += '</div>';
        return detailsHTML;
    }
    
    generateResultActions(result) {
        let actionsHTML = '';
        
        if (result.type === 'customer' || result.type === 'pending-balance' || result.type === 'credit-balance') {
            actionsHTML += `
                <button class="btn btn-sm btn-primary" onclick="viewCustomerDetails('${result.data.name}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-sm btn-info" onclick="viewCustomerHistory('${result.data.name}')">
                    <i class="fas fa-history"></i> History
                </button>
            `;
        } else if (result.type === 'order') {
            actionsHTML += `
                <button class="btn btn-sm btn-primary" onclick="viewOrderDetails('${result.data.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-sm btn-secondary" onclick="printThermalBill(${JSON.stringify(result.data).replace(/"/g, '&quot;')})">
                    <i class="fas fa-print"></i> Print
                </button>
            `;
        }
        
        return actionsHTML;
    }
    
    /**
     * Quick filter functions
     */
    applyQuickFilter(filterType) {
        const searchInput = document.getElementById('advancedSearchInput');
        const searchTypeSelect = document.getElementById('searchType');
        const amountFilter = document.getElementById('amountFilter');
        const balanceFilter = document.getElementById('balanceFilter');
        const dateRangeFilter = document.getElementById('dateRangeFilter');
        
        // Clear search input
        if (searchInput) searchInput.value = '';
        
        switch (filterType) {
            case 'high-pending':
                if (searchTypeSelect) searchTypeSelect.value = 'pending-balance';
                if (amountFilter) amountFilter.value = '1000+';
                if (balanceFilter) balanceFilter.value = 'negative';
                break;
            case 'recent-customers':
                if (searchTypeSelect) searchTypeSelect.value = 'customers';
                if (dateRangeFilter) dateRangeFilter.value = 'week';
                break;
            case 'top-products':
                if (searchTypeSelect) searchTypeSelect.value = 'products';
                break;
            case 'today-orders':
                if (searchTypeSelect) searchTypeSelect.value = 'orders';
                if (dateRangeFilter) dateRangeFilter.value = 'today';
                break;
        }
        
        this.updateSearchPlaceholder();
        this.performAdvancedSearch();
    }
    
    clearAllFilters() {
        // Reset all filter controls
        const filters = ['searchType', 'balanceFilter', 'dateRangeFilter', 'amountFilter'];
        filters.forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) element.selectedIndex = 0;
        });
        
        // Clear search input
        const searchInput = document.getElementById('advancedSearchInput');
        if (searchInput) searchInput.value = '';
        
        // Clear date inputs
        const startDate = document.getElementById('startDateSearch');
        const endDate = document.getElementById('endDateSearch');
        if (startDate) startDate.value = '';
        if (endDate) endDate.value = '';
        
        // Hide custom date range
        const customRange = document.getElementById('customDateRange');
        if (customRange) customRange.classList.add('hidden');
        
        this.updateSearchPlaceholder();
        
        // Clear results
        const container = document.getElementById('searchResultsContainer');
        if (container) {
            container.innerHTML = `
                <div class="search-placeholder">
                    <i class="fas fa-search"></i>
                    <h3>Advanced Search</h3>
                    <p>Use the search box above to find customers, products, orders, or balance information.</p>
                </div>
            `;
        }
        
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) resultsCount.textContent = '0';
        
        this.searchResults = [];
    }
    
    /**
     * Export search results to Excel
     */
    exportSearchResults() {
        if (!this.searchResults.length) {
            this.showNotification('No search results to export', 'warning');
            return;
        }
        
        if (!window.analyticsExport || !window.analyticsExport.isSheetJSLoaded) {
            this.showNotification('Excel export system not available', 'error');
            return;
        }
        
        try {
            const workbook = XLSX.utils.book_new();
            
            // Prepare data for export
            const exportData = [
                ['Type', 'Name/Title', 'Details', 'Amount/Balance', 'Date', 'Status/Category', 'Additional Info']
            ];
            
            this.searchResults.forEach(result => {
                let row = [];
                
                switch (result.type) {
                    case 'customer':
                        row = [
                            'Customer',
                            result.data.name,
                            `Phone: ${result.data.phone || 'N/A'}`,
                            `₹${result.data.balance || 0}`,
                            result.data.lastTransaction ? new Date(result.data.lastTransaction).toLocaleDateString('en-IN') : 'N/A',
                            result.data.balance > 0 ? 'Credit' : result.data.balance < 0 ? 'Pending' : 'Zero',
                            `${result.details.totalTransactions} transactions`
                        ];
                        break;
                    case 'product':
                        row = [
                            'Product',
                            result.data.name,
                            `Code: ${result.details.code}`,
                            `₹${result.data.price}`,
                            'N/A',
                            result.data.category || 'N/A',
                            'Product item'
                        ];
                        break;
                    case 'order':
                        row = [
                            'Order',
                            `Order ${result.data.id}`,
                            `Customer: ${result.data.customerName || 'Walk-in'}`,
                            `₹${result.data.totalAmount || 0}`,
                            new Date(result.data.timestamp).toLocaleDateString('en-IN'),
                            result.data.orderStatus || result.data.paymentStatus || 'N/A',
                            `${result.details.items} items`
                        ];
                        break;
                    case 'pending-balance':
                        row = [
                            'Pending Balance',
                            result.data.name,
                            `Phone: ${result.data.phone || 'N/A'}`,
                            `₹${Math.abs(result.data.balance)}`,
                            result.data.lastTransaction ? new Date(result.data.lastTransaction).toLocaleDateString('en-IN') : 'N/A',
                            `${result.details.priority} Priority`,
                            'Customer due amount'
                        ];
                        break;
                    case 'credit-balance':
                        row = [
                            'Credit Balance',
                            result.data.name,
                            `Phone: ${result.data.phone || 'N/A'}`,
                            `₹${result.data.balance}`,
                            result.data.lastTransaction ? new Date(result.data.lastTransaction).toLocaleDateString('en-IN') : 'N/A',
                            'Credit',
                            'Customer advance amount'
                        ];
                        break;
                }
                
                exportData.push(row);
            });
            
            const ws = XLSX.utils.aoa_to_sheet(exportData);
            ws['!cols'] = [
                { wch: 15 }, { wch: 25 }, { wch: 25 }, { wch: 15 }, 
                { wch: 15 }, { wch: 15 }, { wch: 20 }
            ];
            
            XLSX.utils.book_append_sheet(workbook, ws, "Search Results");
            
            const fileName = `Search_Results_${new Date().toISOString().split('T')[0].replace(/-/g, '')}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.showNotification(`Search results exported: ${fileName}`, 'success');
            
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification('Export failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Data retrieval methods
     */
    getCustomersData() {
        try {
            return JSON.parse(localStorage.getItem('customers') || '[]');
        } catch {
            return window.customerManager ? window.customerManager.customers : [];
        }
    }
    
    getProductsData() {
        return window.MENU_DATA || {};
    }
    
    getOrdersData() {
        try {
            return JSON.parse(localStorage.getItem('pos_orders') || '[]');
        } catch {
            return window.orderTracker ? window.orderTracker.orders : [];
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

// Global functions for HTML onclick handlers
function performAdvancedSearch() {
    if (window.advancedSearch) {
        window.advancedSearch.performAdvancedSearch();
    }
}

function updateSearchPlaceholder() {
    if (window.advancedSearch) {
        window.advancedSearch.updateSearchPlaceholder();
    }
}

function applyQuickFilter(filterType) {
    if (window.advancedSearch) {
        window.advancedSearch.applyQuickFilter(filterType);
    }
}

function clearAllFilters() {
    if (window.advancedSearch) {
        window.advancedSearch.clearAllFilters();
    }
}

function exportSearchResults() {
    if (window.advancedSearch) {
        window.advancedSearch.exportSearchResults();
    }
}

function viewCustomerDetails(customerName) {
    // Integrate with customer management system
    if (window.customerManager && typeof window.customerManager.showCustomerDetails === 'function') {
        window.customerManager.showCustomerDetails(customerName);
    } else {
        window.app?.showNotification(`Viewing details for ${customerName}`, 'info');
    }
}

function viewCustomerHistory(customerName) {
    // Show customer transaction history
    if (window.customerManager && typeof window.customerManager.showCustomerHistory === 'function') {
        window.customerManager.showCustomerHistory(customerName);
    } else {
        window.app?.showNotification(`Viewing history for ${customerName}`, 'info');
    }
}

function viewOrderDetails(orderId) {
    // Integrate with order tracking system
    if (window.orderTracker && typeof window.orderTracker.viewOrderDetails === 'function') {
        window.orderTracker.viewOrderDetails(orderId);
    } else {
        window.app?.showNotification(`Viewing order ${orderId}`, 'info');
    }
}

// Initialize the advanced search system
document.addEventListener('DOMContentLoaded', () => {
    window.advancedSearch = new AdvancedSearchSystem();
});