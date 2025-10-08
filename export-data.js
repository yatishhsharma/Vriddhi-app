/**
 * Export Data System
 * Comprehensive Excel export functionality for the POS system
 */

class ExportDataSystem {
    constructor() {
        this.exportHistory = JSON.parse(localStorage.getItem('exportHistory') || '[]');
        this.isInitialized = false;
    }
    
    initializeExportSystem() {
        if (this.isInitialized) return;
        
        this.setDefaultDates();
        this.updateExportStatus();
        this.renderExportHistory();
        this.isInitialized = true;
        console.log('Export Data System initialized');
    }
    
    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString().split('T')[0];
            
        const startDateInput = document.getElementById('exportStartDate');
        const endDateInput = document.getElementById('exportEndDate');
        
        if (startDateInput) startDateInput.value = firstDayOfMonth;
        if (endDateInput) endDateInput.value = today;
    }
    
    updateExportStatus() {
        const statusIcon = document.getElementById('statusIcon');
        const statusTitle = document.getElementById('statusTitle');
        const statusMessage = document.getElementById('statusMessage');
        
        // Check if analytics export system is available
        if (window.analyticsExport && window.analyticsExport.isSheetJSLoaded) {
            if (statusIcon) {
                statusIcon.className = 'fas fa-check-circle';
                statusIcon.style.color = '#27ae60';
            }
            if (statusTitle) statusTitle.textContent = 'Excel Export System Ready ✓';
            if (statusMessage) statusMessage.textContent = 'All export functions are loaded and ready to use';
        } else {
            if (statusIcon) {
                statusIcon.className = 'fas fa-exclamation-triangle';
                statusIcon.style.color = '#f39c12';
            }
            if (statusTitle) statusTitle.textContent = 'Loading Export System...';
            if (statusMessage) statusMessage.textContent = 'Please wait while the Excel export library loads...';
            
            // Try to check again after a short delay
            setTimeout(() => this.updateExportStatus(), 2000);
        }
    }
    
    /**
     * Export Functions
     */
    async exportCompleteAnalysis() {
        try {
            this.showExportStarted('Complete Business Analysis');
            
            if (!window.analyticsExport) {
                throw new Error('Analytics export system not available');
            }
            
            await window.analyticsExport.exportCompleteAnalysis();
            this.addToExportHistory('Complete Business Analysis', 'All data with full analytics');
            
        } catch (error) {
            this.showExportError('Failed to export complete analysis: ' + error.message);
        }
    }
    
    async exportTodayData() {
        try {
            this.showExportStarted('Today\'s Business Data');
            
            if (!window.analyticsExport) {
                throw new Error('Analytics export system not available');
            }
            
            await window.analyticsExport.exportTodayEntries();
            this.addToExportHistory('Today\'s Data', 'All transactions and data for today');
            
        } catch (error) {
            this.showExportError('Failed to export today\'s data: ' + error.message);
        }
    }
    
    async exportMonthlyReport() {
        try {
            this.showExportStarted('Monthly Report');
            
            if (!window.analyticsExport) {
                throw new Error('Analytics export system not available');
            }
            
            await window.analyticsExport.exportThisMonth();
            this.addToExportHistory('Monthly Report', 'Complete month analysis with trends');
            
        } catch (error) {
            this.showExportError('Failed to export monthly report: ' + error.message);
        }
    }
    
    async exportPendingBalances() {
        try {
            this.showExportStarted('Collection Priority Report');
            
            if (!window.analyticsExport) {
                throw new Error('Analytics export system not available');
            }
            
            await window.analyticsExport.exportPendingBalances();
            this.addToExportHistory('Pending Balances', 'Customer dues with collection priorities');
            
        } catch (error) {
            this.showExportError('Failed to export pending balances: ' + error.message);
        }
    }
    
    async exportCustomDateRange() {
        try {
            const startDate = document.getElementById('exportStartDate')?.value;
            const endDate = document.getElementById('exportEndDate')?.value;
            
            if (!startDate || !endDate) {
                this.showNotification('Please select both start and end dates', 'warning');
                return;
            }
            
            if (new Date(startDate) > new Date(endDate)) {
                this.showNotification('Start date must be before end date', 'error');
                return;
            }
            
            this.showExportStarted(`Custom Range (${startDate} to ${endDate})`);
            
            if (!window.analyticsExport) {
                throw new Error('Analytics export system not available');
            }
            
            await window.analyticsExport.exportCompleteAnalysis({
                start: startDate,
                end: endDate
            });
            
            this.addToExportHistory('Custom Date Range', `Data from ${startDate} to ${endDate}`);
            
        } catch (error) {
            this.showExportError('Failed to export custom date range: ' + error.message);
        }
    }
    
    /**
     * Specific Data Export Functions
     */
    async exportCustomersData() {
        try {
            this.showExportStarted('Customers Data');
            
            if (!window.analyticsExport || !window.analyticsExport.isSheetJSLoaded) {
                throw new Error('Excel export system not available');
            }
            
            const customers = this.getCustomersData();
            const workbook = XLSX.utils.book_new();
            
            // Main customers data
            const customersData = [
                ['🏪 VRIDDH BILLING - CUSTOMERS DATA', '', '', '', '', '', ''],
                ['Report Generated:', new Date().toLocaleString('en-IN'), '', '', '', '', ''],
                ['', '', '', '', '', '', ''],
                ['Customer Name', 'Phone', 'Address', 'Balance (₹)', 'Status', 'Last Transaction', 'Total Transactions']
            ];
            
            customers.forEach(customer => {
                const status = customer.balance > 0 ? 'Credit' : customer.balance < 0 ? 'Pending' : 'Clear';
                customersData.push([
                    customer.name,
                    customer.phone || 'N/A',
                    customer.address || 'N/A',
                    customer.balance || 0,
                    status,
                    customer.lastTransaction ? new Date(customer.lastTransaction).toLocaleDateString('en-IN') : 'N/A',
                    customer.transactions?.length || 0
                ]);
            });
            
            const ws = XLSX.utils.aoa_to_sheet(customersData);
            ws['!cols'] = [
                { wch: 25 }, { wch: 15 }, { wch: 30 }, { wch: 15 }, 
                { wch: 12 }, { wch: 18 }, { wch: 18 }
            ];
            
            XLSX.utils.book_append_sheet(workbook, ws, "Customers Data");
            
            const fileName = `Customers_Data_${this.formatDateForFile(new Date())}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.addToExportHistory('Customers Data', `${customers.length} customer records`);
            this.showNotification(`Customers data exported: ${fileName}`, 'success');
            
        } catch (error) {
            this.showExportError('Failed to export customers data: ' + error.message);
        }
    }
    
    async exportOrdersData() {
        try {
            this.showExportStarted('Orders Data');
            
            if (!window.analyticsExport || !window.analyticsExport.isSheetJSLoaded) {
                throw new Error('Excel export system not available');
            }
            
            const orders = this.getOrdersData();
            const workbook = XLSX.utils.book_new();
            
            // Main orders data
            const ordersData = [
                ['🏪 VRIDDH BILLING - ORDERS DATA', '', '', '', '', '', '', ''],
                ['Report Generated:', new Date().toLocaleString('en-IN'), '', '', '', '', '', ''],
                ['', '', '', '', '', '', '', ''],
                ['Order ID', 'Date', 'Customer', 'Items', 'Total Amount (₹)', 'Payment Method', 'Status', 'Notes']
            ];
            
            orders.forEach(order => {
                const itemsText = order.items?.map(item => `${item.quantity}x ${item.name}`).join(', ') || 'N/A';
                ordersData.push([
                    order.id,
                    new Date(order.timestamp).toLocaleString('en-IN'),
                    order.customerName || 'Walk-in',
                    itemsText,
                    order.totalAmount || 0,
                    order.paymentMethod || 'N/A',
                    order.orderStatus || order.paymentStatus || 'N/A',
                    order.notes || 'N/A'
                ]);
            });
            
            const ws = XLSX.utils.aoa_to_sheet(ordersData);
            ws['!cols'] = [
                { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 40 }, 
                { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 25 }
            ];
            
            XLSX.utils.book_append_sheet(workbook, ws, "Orders Data");
            
            const fileName = `Orders_Data_${this.formatDateForFile(new Date())}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.addToExportHistory('Orders Data', `${orders.length} order records`);
            this.showNotification(`Orders data exported: ${fileName}`, 'success');
            
        } catch (error) {
            this.showExportError('Failed to export orders data: ' + error.message);
        }
    }
    
    async exportProductsData() {
        try {
            this.showExportStarted('Products Data');
            
            if (!window.analyticsExport || !window.analyticsExport.isSheetJSLoaded) {
                throw new Error('Excel export system not available');
            }
            
            const products = this.getProductsData();
            const workbook = XLSX.utils.book_new();
            
            // Main products data
            const productsData = [
                ['🏪 VRIDDH BILLING - PRODUCTS DATA', '', '', '', ''],
                ['Report Generated:', new Date().toLocaleString('en-IN'), '', '', ''],
                ['', '', '', '', ''],
                ['Product Code', 'Product Name', 'Category', 'Price (₹)', 'Description']
            ];
            
            Object.entries(products).forEach(([code, product]) => {
                productsData.push([
                    code,
                    product.name,
                    product.category || 'Other',
                    product.price,
                    product.description || 'N/A'
                ]);
            });
            
            const ws = XLSX.utils.aoa_to_sheet(productsData);
            ws['!cols'] = [
                { wch: 15 }, { wch: 30 }, { wch: 15 }, { wch: 12 }, { wch: 30 }
            ];
            
            XLSX.utils.book_append_sheet(workbook, ws, "Products Data");
            
            const fileName = `Products_Data_${this.formatDateForFile(new Date())}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.addToExportHistory('Products Data', `${Object.keys(products).length} product records`);
            this.showNotification(`Products data exported: ${fileName}`, 'success');
            
        } catch (error) {
            this.showExportError('Failed to export products data: ' + error.message);
        }
    }
    
    async exportBalancesData() {
        try {
            this.showExportStarted('Balance Sheet');
            
            if (!window.analyticsExport || !window.analyticsExport.isSheetJSLoaded) {
                throw new Error('Excel export system not available');
            }
            
            const customers = this.getCustomersData();
            const workbook = XLSX.utils.book_new();
            
            // Balance sheet data
            const balanceData = [
                ['🏪 VRIDDH BILLING - BALANCE SHEET', '', '', '', ''],
                ['Report Generated:', new Date().toLocaleString('en-IN'), '', '', ''],
                ['', '', '', '', ''],
                ['Customer Name', 'Phone', 'Balance (₹)', 'Status', 'Priority']
            ];
            
            let totalCredit = 0;
            let totalDebit = 0;
            
            customers.forEach(customer => {
                const balance = customer.balance || 0;
                let status, priority;
                
                if (balance > 0) {
                    status = 'Credit (जमा)';
                    priority = 'Service Pending';
                    totalCredit += balance;
                } else if (balance < 0) {
                    status = 'Debit (उधार)';
                    priority = Math.abs(balance) > 1000 ? 'High Priority' : 
                              Math.abs(balance) > 500 ? 'Medium Priority' : 'Low Priority';
                    totalDebit += Math.abs(balance);
                } else {
                    status = 'Clear';
                    priority = 'No Action';
                }
                
                balanceData.push([
                    customer.name,
                    customer.phone || 'N/A',
                    balance,
                    status,
                    priority
                ]);
            });
            
            // Add summary
            balanceData.push(['', '', '', '', '']);
            balanceData.push(['BALANCE SUMMARY', '', '', '', '']);
            balanceData.push(['Total Credit Amount', '', totalCredit, '₹', 'Money we owe to customers']);
            balanceData.push(['Total Debit Amount', '', totalDebit, '₹', 'Money customers owe us']);
            balanceData.push(['Net Balance', '', totalCredit - totalDebit, '₹', totalCredit > totalDebit ? 'We owe more' : 'Customers owe more']);
            
            const ws = XLSX.utils.aoa_to_sheet(balanceData);
            ws['!cols'] = [
                { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 20 }, { wch: 20 }
            ];
            
            XLSX.utils.book_append_sheet(workbook, ws, "Balance Sheet");
            
            const fileName = `Balance_Sheet_${this.formatDateForFile(new Date())}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.addToExportHistory('Balance Sheet', `Net balance: ₹${(totalCredit - totalDebit).toFixed(2)}`);
            this.showNotification(`Balance sheet exported: ${fileName}`, 'success');
            
        } catch (error) {
            this.showExportError('Failed to export balance sheet: ' + error.message);
        }
    }
    
    /**
     * Export Status and History Management
     */
    showExportStarted(exportType) {
        this.updateExportStatusMessage(`Generating ${exportType}...`, 'processing');
    }
    
    showExportError(message) {
        this.updateExportStatusMessage(message, 'error');
        this.showNotification(message, 'error');
    }
    
    updateExportStatusMessage(message, type = 'info') {
        const statusIcon = document.getElementById('statusIcon');
        const statusTitle = document.getElementById('statusTitle');
        const statusMessage = document.getElementById('statusMessage');
        
        if (statusIcon) {
            switch (type) {
                case 'processing':
                    statusIcon.className = 'fas fa-spinner fa-spin';
                    statusIcon.style.color = '#3498db';
                    break;
                case 'error':
                    statusIcon.className = 'fas fa-exclamation-triangle';
                    statusIcon.style.color = '#e74c3c';
                    break;
                case 'success':
                    statusIcon.className = 'fas fa-check-circle';
                    statusIcon.style.color = '#27ae60';
                    break;
                default:
                    statusIcon.className = 'fas fa-file-excel';
                    statusIcon.style.color = '#2c3e50';
            }
        }
        
        if (statusTitle) statusTitle.textContent = type === 'error' ? 'Export Error' : 'Excel Export System';
        if (statusMessage) statusMessage.textContent = message;
        
        // Reset status after a delay (except for errors)
        if (type !== 'error') {
            setTimeout(() => {
                this.updateExportStatus();
            }, 3000);
        }
    }
    
    addToExportHistory(exportType, description) {
        const historyItem = {
            id: Date.now().toString(),
            type: exportType,
            description: description,
            timestamp: new Date().toISOString(),
            fileName: this.generateFileName(exportType)
        };
        
        this.exportHistory.unshift(historyItem);
        
        // Keep only last 10 exports
        if (this.exportHistory.length > 10) {
            this.exportHistory = this.exportHistory.slice(0, 10);
        }
        
        localStorage.setItem('exportHistory', JSON.stringify(this.exportHistory));
        this.renderExportHistory();
    }
    
    renderExportHistory() {
        const container = document.getElementById('exportHistory');
        if (!container) return;
        
        if (this.exportHistory.length === 0) {
            container.innerHTML = `
                <div class="no-history">
                    <i class="fas fa-file-excel"></i>
                    <p>No exports generated yet. Create your first export above!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.exportHistory.map(item => `
            <div class="history-item">
                <div class="history-icon">
                    <i class="fas fa-file-excel"></i>
                </div>
                <div class="history-content">
                    <div class="history-title">${item.type}</div>
                    <div class="history-description">${item.description}</div>
                    <div class="history-timestamp">${new Date(item.timestamp).toLocaleString('en-IN')}</div>
                </div>
                <div class="history-actions">
                    <span class="history-status">✓ Completed</span>
                </div>
            </div>
        `).join('');
    }
    
    /**
     * Utility Functions
     */
    getCustomersData() {
        try {
            return JSON.parse(localStorage.getItem('customers') || '[]');
        } catch {
            return window.customerManager ? window.customerManager.customers : [];
        }
    }
    
    getOrdersData() {
        try {
            return JSON.parse(localStorage.getItem('pos_orders') || '[]');
        } catch {
            return window.orderTracker ? window.orderTracker.orders : [];
        }
    }
    
    getProductsData() {
        return window.MENU_DATA || {};
    }
    
    formatDateForFile(date) {
        return date.toISOString().split('T')[0].replace(/-/g, '');
    }
    
    generateFileName(exportType) {
        const date = this.formatDateForFile(new Date());
        return `${exportType.replace(/\s+/g, '_')}_${date}.xlsx`;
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
function exportCompleteAnalysis() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportCompleteAnalysis();
    }
}

function exportTodayData() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportTodayData();
    }
}

function exportMonthlyReport() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportMonthlyReport();
    }
}

function exportPendingBalances() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportPendingBalances();
    }
}

function exportCustomDateRange() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportCustomDateRange();
    }
}

function exportCustomersData() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportCustomersData();
    }
}

function exportOrdersData() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportOrdersData();
    }
}

function exportProductsData() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportProductsData();
    }
}

function exportBalancesData() {
    if (window.exportDataSystem) {
        window.exportDataSystem.exportBalancesData();
    }
}

// Initialize export data system
document.addEventListener('DOMContentLoaded', () => {
    window.exportDataSystem = new ExportDataSystem();
});
