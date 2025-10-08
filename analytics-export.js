/**
 * Advanced Analytics and Excel Export System
 * Provides comprehensive shop analysis and Excel export functionality
 */

class AnalyticsExportSystem {
    constructor() {
        this.initializeSystem();
    }
    
    initializeSystem() {
        console.log('Analytics and Export System initialized');
        this.loadSheetJS();
    }
    
    // Load SheetJS library for Excel export
    loadSheetJS() {
        if (typeof XLSX === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
            script.onload = () => {
                console.log('SheetJS loaded successfully');
                this.isSheetJSLoaded = true;
            };
            script.onerror = () => {
                console.warn('Failed to load SheetJS. Excel export will be limited.');
                this.isSheetJSLoaded = false;
            };
            document.head.appendChild(script);
        } else {
            this.isSheetJSLoaded = true;
        }
    }
    
    // ===================== SHOP ANALYSIS METHODS =====================
    
    /**
     * Get comprehensive shop analytics
     */
    getShopAnalytics(dateRange = null) {
        const orders = this.getOrdersData();
        const customers = this.getCustomersData();
        const menuData = this.getMenuData();
        
        let filteredOrders = orders;
        if (dateRange) {
            filteredOrders = this.filterOrdersByDateRange(orders, dateRange.start, dateRange.end);
        }
        
        return {
            overview: this.getOverviewAnalytics(filteredOrders, customers),
            sales: this.getSalesAnalytics(filteredOrders),
            products: this.getProductAnalytics(filteredOrders, menuData),
            customers: this.getCustomerAnalytics(customers, filteredOrders),
            financial: this.getFinancialAnalytics(filteredOrders, customers),
            trends: this.getTrendAnalytics(orders),
            performance: this.getPerformanceAnalytics(filteredOrders)
        };
    }
    
    getOverviewAnalytics(orders, customers) {
        const totalOrders = orders.length;
        const totalCustomers = customers.length;
        const totalRevenue = orders.reduce((sum, order) => 
            sum + (order.paymentStatus === 'Paid' ? order.totalAmount : 0), 0);
        const pendingAmount = customers.reduce((sum, customer) => 
            sum + (customer.balance < 0 ? Math.abs(customer.balance) : 0), 0);
        const creditAmount = customers.reduce((sum, customer) => 
            sum + (customer.balance > 0 ? customer.balance : 0), 0);
        
        return {
            totalOrders,
            totalCustomers,
            totalRevenue,
            pendingAmount,
            creditAmount,
            netBalance: creditAmount - pendingAmount,
            averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
            ordersPerCustomer: totalCustomers > 0 ? totalOrders / totalCustomers : 0
        };
    }
    
    getSalesAnalytics(orders) {
        const salesByDay = {};
        const salesByStatus = {};
        const salesByPaymentMethod = {};
        
        orders.forEach(order => {
            const date = new Date(order.timestamp).toISOString().split('T')[0];
            salesByDay[date] = (salesByDay[date] || 0) + order.totalAmount;
            
            salesByStatus[order.orderStatus] = (salesByStatus[order.orderStatus] || 0) + 1;
            salesByPaymentMethod[order.paymentMethod] = (salesByPaymentMethod[order.paymentMethod] || 0) + order.totalAmount;
        });
        
        return {
            salesByDay,
            salesByStatus,
            salesByPaymentMethod,
            totalSales: orders.reduce((sum, order) => sum + order.totalAmount, 0),
            paidSales: orders.filter(o => o.paymentStatus === 'Paid').reduce((sum, order) => sum + order.totalAmount, 0),
            pendingSales: orders.filter(o => o.paymentStatus === 'Pending').reduce((sum, order) => sum + order.totalAmount, 0)
        };
    }
    
    getProductAnalytics(orders, menuData) {
        const productSales = {};
        const categorySales = {};
        
        orders.forEach(order => {
            order.items.forEach(item => {
                if (!productSales[item.name]) {
                    productSales[item.name] = {
                        name: item.name,
                        quantitySold: 0,
                        totalRevenue: 0,
                        timesOrdered: 0,
                        category: item.category || 'other'
                    };
                }
                
                productSales[item.name].quantitySold += item.quantity;
                productSales[item.name].totalRevenue += item.total;
                productSales[item.name].timesOrdered += 1;
                
                const category = item.category || 'other';
                categorySales[category] = (categorySales[category] || 0) + item.total;
            });
        });
        
        const topProducts = Object.values(productSales)
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .slice(0, 10);
            
        const slowMovingProducts = Object.values(productSales)
            .sort((a, b) => a.quantitySold - b.quantitySold)
            .slice(0, 10);
        
        return {
            productSales,
            categorySales,
            topProducts,
            slowMovingProducts,
            totalUniqueProducts: Object.keys(productSales).length
        };
    }
    
    getCustomerAnalytics(customers, orders) {
        const customerOrderCount = {};
        const customerRevenue = {};
        
        orders.forEach(order => {
            const customer = order.customerName || 'Walk-in';
            customerOrderCount[customer] = (customerOrderCount[customer] || 0) + 1;
            customerRevenue[customer] = (customerRevenue[customer] || 0) + order.totalAmount;
        });
        
        const topCustomers = Object.entries(customerRevenue)
            .map(([name, revenue]) => ({
                name,
                revenue,
                orderCount: customerOrderCount[name] || 0,
                avgOrderValue: revenue / (customerOrderCount[name] || 1)
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);
        
        const pendingBalanceCustomers = customers
            .filter(c => c.balance < 0)
            .map(c => ({
                name: c.name,
                phone: c.phone,
                pendingAmount: Math.abs(c.balance),
                lastTransaction: c.lastTransaction
            }))
            .sort((a, b) => b.pendingAmount - a.pendingAmount);
        
        const creditBalanceCustomers = customers
            .filter(c => c.balance > 0)
            .map(c => ({
                name: c.name,
                phone: c.phone,
                creditAmount: c.balance,
                lastTransaction: c.lastTransaction
            }))
            .sort((a, b) => b.creditAmount - a.creditAmount);
        
        return {
            topCustomers,
            pendingBalanceCustomers,
            creditBalanceCustomers,
            totalPendingBalance: pendingBalanceCustomers.reduce((sum, c) => sum + c.pendingAmount, 0),
            totalCreditBalance: creditBalanceCustomers.reduce((sum, c) => sum + c.creditAmount, 0),
            activeCustomers: customers.filter(c => c.lastTransaction && this.isDateRecent(c.lastTransaction, 30)).length
        };
    }
    
    getFinancialAnalytics(orders, customers) {
        const cashSales = orders.filter(o => o.paymentMethod === 'Cash' && o.paymentStatus === 'Paid')
            .reduce((sum, o) => sum + o.totalAmount, 0);
        const upiSales = orders.filter(o => o.paymentMethod === 'UPI' && o.paymentStatus === 'Paid')
            .reduce((sum, o) => sum + o.totalAmount, 0);
        const balanceSales = orders.filter(o => o.paymentMethod === 'Balance')
            .reduce((sum, o) => sum + o.totalAmount, 0);
        
        const totalReceivables = customers.reduce((sum, c) => sum + (c.balance < 0 ? Math.abs(c.balance) : 0), 0);
        const totalPayables = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);
        
        return {
            cashSales,
            upiSales,
            balanceSales,
            totalReceivables,
            totalPayables,
            netCashFlow: cashSales + upiSales - totalPayables,
            outstandingAmount: totalReceivables
        };
    }
    
    getTrendAnalytics(orders) {
        const last30Days = this.getDateRange(30);
        const dailySales = {};
        const monthlySales = {};
        
        last30Days.forEach(date => {
            dailySales[date] = 0;
        });
        
        orders.forEach(order => {
            const date = new Date(order.timestamp).toISOString().split('T')[0];
            const month = date.substring(0, 7); // YYYY-MM format
            
            if (dailySales.hasOwnProperty(date)) {
                dailySales[date] += order.totalAmount;
            }
            
            monthlySales[month] = (monthlySales[month] || 0) + order.totalAmount;
        });
        
        return {
            dailySales,
            monthlySales,
            growthRate: this.calculateGrowthRate(dailySales)
        };
    }
    
    getPerformanceAnalytics(orders) {
        const hourlyDistribution = {};
        const weekdayDistribution = {};
        
        orders.forEach(order => {
            const date = new Date(order.timestamp);
            const hour = date.getHours();
            const weekday = date.getDay();
            
            hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
            weekdayDistribution[weekday] = (weekdayDistribution[weekday] || 0) + 1;
        });
        
        return {
            hourlyDistribution,
            weekdayDistribution,
            peakHour: Object.entries(hourlyDistribution).reduce((a, b) => a[1] > b[1] ? a : b)[0],
            peakDay: Object.entries(weekdayDistribution).reduce((a, b) => a[1] > b[1] ? a : b)[0]
        };
    }
    
    // ===================== EXCEL EXPORT METHODS =====================
    
    /**
     * Export comprehensive shop analysis to Excel
     */
    async exportCompleteAnalysis(dateRange = null) {
        if (!this.isSheetJSLoaded) {
            this.showNotification('Excel export library not loaded. Please try again.', 'error');
            return;
        }
        
        try {
            const analytics = this.getShopAnalytics(dateRange);
            const workbook = XLSX.utils.book_new();
            
            // Sheet 1: Overview
            this.addOverviewSheet(workbook, analytics.overview, dateRange);
            
            // Sheet 2: Sales Analysis
            this.addSalesAnalysisSheet(workbook, analytics.sales);
            
            // Sheet 3: Product Analysis
            this.addProductAnalysisSheet(workbook, analytics.products);
            
            // Sheet 4: Customer Analysis
            this.addCustomerAnalysisSheet(workbook, analytics.customers);
            
            // Sheet 5: Financial Summary
            this.addFinancialSheet(workbook, analytics.financial);
            
            // Sheet 6: Daily Entries
            this.addDailyEntriesSheet(workbook, dateRange);
            
            // Sheet 7: Monthly Summary
            this.addMonthlySummarySheet(workbook);
            
            // Sheet 8: Pending Balances
            this.addPendingBalancesSheet(workbook, analytics.customers.pendingBalanceCustomers);
            
            // Sheet 9: Raw Data
            this.addRawDataSheets(workbook);
            
            const fileName = `VRIDDH_BILLING_Analysis_${this.formatDateForFile(new Date())}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            
            this.showNotification(`Excel file exported successfully: ${fileName}`, 'success');
            
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            this.showNotification('Error exporting to Excel: ' + error.message, 'error');
        }
    }
    
    addOverviewSheet(workbook, overview, dateRange) {
        const data = [
            ['🏪 VRIDDH BILLING - SHOP OVERVIEW', '', '', ''],
            ['Report Generated:', new Date().toLocaleString('en-IN'), '', ''],
            ['Period:', dateRange ? `${dateRange.start} to ${dateRange.end}` : 'All Time', '', ''],
            ['', '', '', ''],
            ['METRIC', 'VALUE', 'CURRENCY', 'NOTES'],
            ['Total Orders', overview.totalOrders, '', 'Number of orders processed'],
            ['Total Customers', overview.totalCustomers, '', 'Registered customers'],
            ['Total Revenue', overview.totalRevenue, '₹', 'Total sales amount'],
            ['Pending Amount', overview.pendingAmount, '₹', 'Customer outstanding balance'],
            ['Credit Amount', overview.creditAmount, '₹', 'Customer advance payments'],
            ['Net Balance', overview.netBalance, '₹', 'Credit - Pending'],
            ['Average Order Value', Math.round(overview.averageOrderValue), '₹', 'Revenue ÷ Orders'],
            ['Orders per Customer', Math.round(overview.ordersPerCustomer * 100) / 100, '', 'Customer engagement metric'],
            ['', '', '', ''],
            ['KEY INSIGHTS', '', '', ''],
            [`${overview.totalOrders > 100 ? 'High' : overview.totalOrders > 50 ? 'Medium' : 'Low'} Order Volume`, '', '', ''],
            [`${overview.netBalance > 0 ? 'Positive' : 'Negative'} Net Balance`, '', '', ''],
            [`₹${Math.round(overview.averageOrderValue)} Average Order`, '', '', '']
        ];
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        
        // Set column widths
        ws['!cols'] = [
            { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 30 }
        ];
        
        // Style header rows
        ws['A1'].s = { font: { bold: true, sz: 14 }, fill: { fgColor: { rgb: "4472C4" } } };
        
        XLSX.utils.book_append_sheet(workbook, ws, "Overview");
    }
    
    addSalesAnalysisSheet(workbook, sales) {
        const data = [
            ['📊 SALES ANALYSIS', '', '', ''],
            ['', '', '', ''],
            ['SALES SUMMARY', '', '', ''],
            ['Total Sales', sales.totalSales, '₹', ''],
            ['Paid Sales', sales.paidSales, '₹', ''],
            ['Pending Sales', sales.pendingSales, '₹', ''],
            ['', '', '', ''],
            ['DAILY SALES BREAKDOWN', '', '', ''],
            ['Date', 'Amount (₹)', 'Day of Week', '']
        ];
        
        // Add daily sales data
        Object.entries(sales.salesByDay)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .forEach(([date, amount]) => {
                const dayName = new Date(date).toLocaleDateString('en-IN', { weekday: 'long' });
                data.push([date, amount, dayName, '']);
            });
        
        data.push(['', '', '', '']);
        data.push(['PAYMENT METHOD BREAKDOWN', '', '', '']);
        data.push(['Payment Method', 'Amount (₹)', 'Percentage', '']);
        
        const totalPayments = Object.values(sales.salesByPaymentMethod).reduce((sum, amount) => sum + amount, 0);
        Object.entries(sales.salesByPaymentMethod).forEach(([method, amount]) => {
            const percentage = totalPayments > 0 ? (amount / totalPayments * 100).toFixed(1) + '%' : '0%';
            data.push([method, amount, percentage, '']);
        });
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{ wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 10 }];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Sales Analysis");
    }
    
    addProductAnalysisSheet(workbook, products) {
        const data = [
            ['🛍️ PRODUCT ANALYSIS', '', '', '', '', ''],
            ['', '', '', '', '', ''],
            ['TOP SELLING PRODUCTS', '', '', '', '', ''],
            ['Rank', 'Product Name', 'Quantity Sold', 'Revenue (₹)', 'Times Ordered', 'Category']
        ];
        
        products.topProducts.forEach((product, index) => {
            data.push([
                index + 1,
                product.name,
                product.quantitySold,
                product.totalRevenue,
                product.timesOrdered,
                product.category
            ]);
        });
        
        data.push(['', '', '', '', '', '']);
        data.push(['CATEGORY WISE SALES', '', '', '', '', '']);
        data.push(['Category', 'Total Sales (₹)', 'Percentage', '', '', '']);
        
        const totalCategorySales = Object.values(products.categorySales).reduce((sum, amount) => sum + amount, 0);
        Object.entries(products.categorySales)
            .sort(([,a], [,b]) => b - a)
            .forEach(([category, amount]) => {
                const percentage = totalCategorySales > 0 ? (amount / totalCategorySales * 100).toFixed(1) + '%' : '0%';
                data.push([category, amount, percentage, '', '', '']);
            });
        
        data.push(['', '', '', '', '', '']);
        data.push(['SLOW MOVING PRODUCTS', '', '', '', '', '']);
        data.push(['Product Name', 'Quantity Sold', 'Revenue (₹)', 'Category', '', '']);
        
        products.slowMovingProducts.forEach(product => {
            data.push([
                product.name,
                product.quantitySold,
                product.totalRevenue,
                product.category,
                '', ''
            ]);
        });
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Product Analysis");
    }
    
    addCustomerAnalysisSheet(workbook, customers) {
        const data = [
            ['👥 CUSTOMER ANALYSIS', '', '', '', '', ''],
            ['', '', '', '', '', ''],
            ['TOP CUSTOMERS BY REVENUE', '', '', '', '', ''],
            ['Rank', 'Customer Name', 'Total Revenue (₹)', 'Order Count', 'Avg Order Value (₹)', 'Status']
        ];
        
        customers.topCustomers.forEach((customer, index) => {
            data.push([
                index + 1,
                customer.name,
                customer.revenue,
                customer.orderCount,
                Math.round(customer.avgOrderValue),
                'Active'
            ]);
        });
        
        data.push(['', '', '', '', '', '']);
        data.push(['CUSTOMER STATISTICS', '', '', '', '', '']);
        data.push(['Metric', 'Value', '', '', '', '']);
        data.push(['Active Customers', customers.activeCustomers, '', '', '', '']);
        data.push(['Total Pending Balance', customers.totalPendingBalance, '₹', '', '', '']);
        data.push(['Total Credit Balance', customers.totalCreditBalance, '₹', '', '', '']);
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 18 }, { wch: 15 }, { wch: 18 }, { wch: 15 }];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Customer Analysis");
    }
    
    addFinancialSheet(workbook, financial) {
        const data = [
            ['💰 FINANCIAL SUMMARY', '', '', ''],
            ['', '', '', ''],
            ['REVENUE BREAKDOWN', '', '', ''],
            ['Revenue Source', 'Amount (₹)', 'Percentage', 'Notes'],
            ['Cash Sales', financial.cashSales, this.calculatePercentage(financial.cashSales, financial.cashSales + financial.upiSales + financial.balanceSales), 'Direct cash payments'],
            ['UPI Sales', financial.upiSales, this.calculatePercentage(financial.upiSales, financial.cashSales + financial.upiSales + financial.balanceSales), 'Digital payments'],
            ['Balance Sales', financial.balanceSales, this.calculatePercentage(financial.balanceSales, financial.cashSales + financial.upiSales + financial.balanceSales), 'Credit transactions'],
            ['', '', '', ''],
            ['OUTSTANDING AMOUNTS', '', '', ''],
            ['Type', 'Amount (₹)', 'Impact', 'Action Required'],
            ['Receivables (Customer Dues)', financial.totalReceivables, 'Positive', 'Collection needed'],
            ['Payables (Advance from Customers)', financial.totalPayables, 'Negative', 'Service/Goods pending'],
            ['Net Cash Flow', financial.netCashFlow, financial.netCashFlow > 0 ? 'Positive' : 'Negative', 'Overall position'],
            ['Outstanding Amount', financial.outstandingAmount, 'Collection Target', 'Priority collection']
        ];
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 25 }];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Financial Summary");
    }
    
    addDailyEntriesSheet(workbook, dateRange = null) {
        const orders = this.getOrdersData();
        const customers = this.getCustomersData();
        
        let filteredOrders = orders;
        if (dateRange) {
            filteredOrders = this.filterOrdersByDateRange(orders, dateRange.start, dateRange.end);
        }
        
        const data = [
            ['📅 DAILY ENTRIES', '', '', '', '', '', '', ''],
            ['Period:', dateRange ? `${dateRange.start} to ${dateRange.end}` : 'All Time', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
            ['Date', 'Order ID', 'Customer', 'Items', 'Amount (₹)', 'Payment Method', 'Status', 'Time']
        ];
        
        filteredOrders
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .forEach(order => {
                const date = new Date(order.timestamp).toLocaleDateString('en-IN');
                const time = new Date(order.timestamp).toLocaleTimeString('en-IN');
                const items = order.items.map(item => `${item.quantity}x ${item.name}`).join(', ');
                
                data.push([
                    date,
                    order.id,
                    order.customerName || 'Walk-in',
                    items,
                    order.totalAmount,
                    order.paymentMethod,
                    order.orderStatus,
                    time
                ]);
            });
        
        // Add daily summaries
        const dailySummary = {};
        filteredOrders.forEach(order => {
            const date = new Date(order.timestamp).toLocaleDateString('en-IN');
            if (!dailySummary[date]) {
                dailySummary[date] = { orders: 0, revenue: 0 };
            }
            dailySummary[date].orders++;
            dailySummary[date].revenue += order.totalAmount;
        });
        
        data.push(['', '', '', '', '', '', '', '']);
        data.push(['DAILY SUMMARY', '', '', '', '', '', '', '']);
        data.push(['Date', 'Total Orders', 'Total Revenue (₹)', 'Avg Order Value (₹)', '', '', '', '']);
        
        Object.entries(dailySummary)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .forEach(([date, summary]) => {
                data.push([
                    date,
                    summary.orders,
                    summary.revenue,
                    Math.round(summary.revenue / summary.orders),
                    '', '', '', ''
                ]);
            });
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [
            { wch: 15 }, { wch: 15 }, { wch: 20 }, { wch: 30 }, 
            { wch: 12 }, { wch: 15 }, { wch: 12 }, { wch: 12 }
        ];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Daily Entries");
    }
    
    addMonthlySummarySheet(workbook) {
        const orders = this.getOrdersData();
        const customers = this.getCustomersData();
        
        const monthlySummary = {};
        
        orders.forEach(order => {
            const month = new Date(order.timestamp).toISOString().substring(0, 7); // YYYY-MM
            if (!monthlySummary[month]) {
                monthlySummary[month] = {
                    orders: 0,
                    revenue: 0,
                    customers: new Set(),
                    paidAmount: 0,
                    pendingAmount: 0
                };
            }
            
            monthlySummary[month].orders++;
            monthlySummary[month].revenue += order.totalAmount;
            monthlySummary[month].customers.add(order.customerName || 'Walk-in');
            
            if (order.paymentStatus === 'Paid') {
                monthlySummary[month].paidAmount += order.totalAmount;
            } else {
                monthlySummary[month].pendingAmount += order.totalAmount;
            }
        });
        
        const data = [
            ['📊 MONTHLY SUMMARY', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
            ['Month', 'Orders', 'Revenue (₹)', 'Unique Customers', 'Paid Amount (₹)', 'Pending Amount (₹)', 'Avg Order Value (₹)', 'Growth %']
        ];
        
        const monthEntries = Object.entries(monthlySummary)
            .sort(([a], [b]) => new Date(a) - new Date(b));
            
        monthEntries.forEach(([month, summary], index) => {
            const prevRevenue = index > 0 ? monthEntries[index - 1][1].revenue : summary.revenue;
            const growthRate = index > 0 ? ((summary.revenue - prevRevenue) / prevRevenue * 100).toFixed(1) + '%' : '0%';
            
            data.push([
                month,
                summary.orders,
                summary.revenue,
                summary.customers.size,
                summary.paidAmount,
                summary.pendingAmount,
                Math.round(summary.revenue / summary.orders),
                growthRate
            ]);
        });
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [
            { wch: 12 }, { wch: 10 }, { wch: 15 }, { wch: 18 }, 
            { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 12 }
        ];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Monthly Summary");
    }
    
    addPendingBalancesSheet(workbook, pendingCustomers) {
        const data = [
            ['⚠️ PENDING BALANCES (खाता बकाया)', '', '', '', '', ''],
            ['Collection Priority Report', '', '', '', '', ''],
            ['Generated:', new Date().toLocaleString('en-IN'), '', '', '', ''],
            ['', '', '', '', '', ''],
            ['Customer Name', 'Phone Number', 'Pending Amount (₹)', 'Days Overdue', 'Last Transaction', 'Priority']
        ];
        
        const customers = this.getCustomersData();
        const today = new Date();
        
        pendingCustomers.forEach(customer => {
            const lastTransactionDate = customer.lastTransaction ? new Date(customer.lastTransaction) : null;
            const daysOverdue = lastTransactionDate ? 
                Math.floor((today - lastTransactionDate) / (1000 * 60 * 60 * 24)) : 0;
            
            let priority = 'Low';
            if (customer.pendingAmount > 1000) priority = 'High';
            else if (customer.pendingAmount > 500) priority = 'Medium';
            
            if (daysOverdue > 30) priority = 'High';
            
            data.push([
                customer.name,
                customer.phone || 'N/A',
                customer.pendingAmount,
                daysOverdue,
                lastTransactionDate ? lastTransactionDate.toLocaleDateString('en-IN') : 'N/A',
                priority
            ]);
        });
        
        // Add summary
        const totalPending = pendingCustomers.reduce((sum, c) => sum + c.pendingAmount, 0);
        const highPriorityAmount = pendingCustomers
            .filter(c => c.pendingAmount > 1000)
            .reduce((sum, c) => sum + c.pendingAmount, 0);
        
        data.push(['', '', '', '', '', '']);
        data.push(['COLLECTION SUMMARY', '', '', '', '', '']);
        data.push(['Total Customers with Pending Balance', pendingCustomers.length, '', '', '', '']);
        data.push(['Total Pending Amount', totalPending, '₹', '', '', '']);
        data.push(['High Priority Amount (>₹1000)', highPriorityAmount, '₹', '', '', '']);
        data.push(['Collection Target This Month', Math.round(totalPending * 0.7), '₹', '70% target', '', '']);
        
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 18 }, { wch: 15 }, { wch: 18 }, { wch: 12 }];
        
        XLSX.utils.book_append_sheet(workbook, ws, "Pending Balances");
    }
    
    addRawDataSheets(workbook) {
        // Orders raw data
        const ordersData = [['Order ID', 'Date', 'Customer', 'Phone', 'Items JSON', 'Total Amount', 'Payment Method', 'Payment Status', 'Order Status', 'Notes']];
        
        this.getOrdersData().forEach(order => {
            ordersData.push([
                order.id,
                new Date(order.timestamp).toLocaleString('en-IN'),
                order.customerName || 'Walk-in',
                order.customerPhone || 'N/A',
                JSON.stringify(order.items),
                order.totalAmount,
                order.paymentMethod,
                order.paymentStatus,
                order.orderStatus,
                order.notes || 'N/A'
            ]);
        });
        
        const ordersWS = XLSX.utils.aoa_to_sheet(ordersData);
        ordersWS['!cols'] = [
            { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 15 }, 
            { wch: 50 }, { wch: 12 }, { wch: 15 }, { wch: 12 }, 
            { wch: 12 }, { wch: 30 }
        ];
        XLSX.utils.book_append_sheet(workbook, ordersWS, "Raw Orders Data");
        
        // Customers raw data
        const customersData = [['Customer Name', 'Phone', 'Address', 'Balance', 'Created Date', 'Last Transaction', 'Total Transactions', 'Total Amount']];
        
        this.getCustomersData().forEach(customer => {
            customersData.push([
                customer.name,
                customer.phone || 'N/A',
                customer.address || 'N/A',
                customer.balance,
                customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('en-IN') : 'N/A',
                customer.lastTransaction ? new Date(customer.lastTransaction).toLocaleDateString('en-IN') : 'N/A',
                customer.transactions ? customer.transactions.length : 0,
                customer.totalAmount || 0
            ]);
        });
        
        const customersWS = XLSX.utils.aoa_to_sheet(customersData);
        customersWS['!cols'] = [
            { wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, 
            { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 15 }
        ];
        XLSX.utils.book_append_sheet(workbook, customersWS, "Raw Customers Data");
    }
    
    // ===================== UTILITY METHODS =====================
    
    getOrdersData() {
        try {
            return JSON.parse(localStorage.getItem('pos_orders') || '[]');
        } catch {
            return window.orderTracker ? window.orderTracker.orders : [];
        }
    }
    
    getCustomersData() {
        try {
            return JSON.parse(localStorage.getItem('customers') || '[]');
        } catch {
            return window.customerManager ? window.customerManager.customers : [];
        }
    }
    
    getMenuData() {
        return window.MENU_DATA || {};
    }
    
    filterOrdersByDateRange(orders, startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // Include full end date
        
        return orders.filter(order => {
            const orderDate = new Date(order.timestamp);
            return orderDate >= start && orderDate <= end;
        });
    }
    
    isDateRecent(dateString, days) {
        const date = new Date(dateString);
        const today = new Date();
        const diffTime = Math.abs(today - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= days;
    }
    
    getDateRange(days) {
        const dates = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            dates.push(date.toISOString().split('T')[0]);
        }
        return dates;
    }
    
    calculateGrowthRate(dailySales) {
        const dates = Object.keys(dailySales).sort();
        if (dates.length < 2) return 0;
        
        const firstWeek = dates.slice(0, 7).reduce((sum, date) => sum + dailySales[date], 0);
        const lastWeek = dates.slice(-7).reduce((sum, date) => sum + dailySales[date], 0);
        
        if (firstWeek === 0) return 0;
        return ((lastWeek - firstWeek) / firstWeek * 100).toFixed(1);
    }
    
    calculatePercentage(value, total) {
        if (total === 0) return '0%';
        return ((value / total) * 100).toFixed(1) + '%';
    }
    
    formatDateForFile(date) {
        return date.toISOString().split('T')[0].replace(/-/g, '');
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
    
    // ===================== QUICK EXPORT METHODS =====================
    
    /**
     * Quick export methods for specific data sets
     */
    async exportTodayEntries() {
        const today = new Date().toISOString().split('T')[0];
        await this.exportCompleteAnalysis({ start: today, end: today });
    }
    
    async exportThisMonth() {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        const lastDay = today.toISOString().split('T')[0];
        await this.exportCompleteAnalysis({ start: firstDay, end: lastDay });
    }
    
    async exportPendingBalances() {
        if (!this.isSheetJSLoaded) {
            this.showNotification('Excel export library not loaded. Please try again.', 'error');
            return;
        }
        
        const customers = this.getCustomersData();
        const pendingCustomers = customers
            .filter(c => c.balance < 0)
            .map(c => ({
                name: c.name,
                phone: c.phone,
                pendingAmount: Math.abs(c.balance),
                lastTransaction: c.lastTransaction
            }))
            .sort((a, b) => b.pendingAmount - a.pendingAmount);
            
        const workbook = XLSX.utils.book_new();
        this.addPendingBalancesSheet(workbook, pendingCustomers);
        
        const fileName = `Pending_Balances_${this.formatDateForFile(new Date())}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        this.showNotification(`Pending balances exported: ${fileName}`, 'success');
    }
}

// Initialize the analytics system
document.addEventListener('DOMContentLoaded', () => {
    window.analyticsExport = new AnalyticsExportSystem();
});