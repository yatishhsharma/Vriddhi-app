/**
 * Thermal Print System
 * Handles thermal receipt printing with optimized formatting
 */

class ThermalPrintSystem {
    constructor() {
        this.printWidth = 32; // Characters per line for 58mm thermal printer
        this.businessName = "VRIDDHI";
        this.businessTagline = "हर आवाज़ से होगी वृद्धि";
    }
    
    /**
     * Generate thermal-optimized bill content
     */
    generateThermalBill(orderData = null) {
        let order = orderData;
        
        // If no order data provided, get current order from order manager
        if (!order) {
            if (window.orderManager && window.orderManager.currentOrder.length > 0) {
                order = {
                    items: window.orderManager.currentOrder,
                    total: window.orderManager.totalAmount,
                    customerName: window.orderManager.customerName || 'Walk-in Customer',
                    timestamp: new Date()
                };
            } else {
                throw new Error('No order data available for printing');
            }
        }
        
        let receipt = '';
        
        // Header
        receipt += this.centerText(this.businessName) + '\n';
        receipt += this.centerText(this.businessTagline) + '\n';
        receipt += this.printLine('-') + '\n';
        receipt += this.centerText('BILL RECEIPT') + '\n';
        receipt += this.printLine('-') + '\n';
        
        // Bill Info
        const billNo = this.generateBillNumber();
        const dateTime = this.formatDateTime(order.timestamp || new Date());
        
        receipt += this.leftRightText('Bill No:', billNo) + '\n';
        receipt += this.leftRightText('Date:', dateTime.date) + '\n';
        receipt += this.leftRightText('Time:', dateTime.time) + '\n';
        
        if (order.customerName && order.customerName !== 'Walk-in Customer') {
            receipt += this.leftRightText('Customer:', order.customerName.substring(0, 15)) + '\n';
        }
        
        receipt += this.printLine('-') + '\n';
        
        // Items Header
        receipt += this.formatItemLine('ITEM', 'QTY', 'AMT') + '\n';
        receipt += this.printLine('-') + '\n';
        
        // Items
        let totalAmount = 0;
        if (order.items && order.items.length > 0) {
            order.items.forEach(item => {
                const itemTotal = (item.price * item.quantity) || item.total || 0;
                totalAmount += itemTotal;
                
                const itemName = item.name.substring(0, 16);
                const qty = item.quantity.toString();
                const amount = '₹' + itemTotal.toFixed(0);
                
                receipt += this.formatItemLine(itemName, qty, amount) + '\n';
            });
        }
        
        receipt += this.printLine('-') + '\n';
        
        // Total
        const finalTotal = order.total || totalAmount;
        receipt += this.leftRightText('TOTAL:', '₹' + finalTotal.toFixed(0)) + '\n';
        receipt += this.printLine('=') + '\n';
        
        // Payment info (if available)
        if (order.paymentMethod) {
            receipt += this.leftRightText('Payment:', order.paymentMethod) + '\n';
        }
        if (order.paymentStatus) {
            receipt += this.leftRightText('Status:', order.paymentStatus) + '\n';
        }
        
        receipt += '\n';
        
        // Footer
        receipt += this.centerText('Thank You!') + '\n';
        receipt += this.centerText('धन्यवाद!') + '\n';
        receipt += this.centerText('Come Again Soon') + '\n';
        receipt += '\n';
        receipt += this.centerText('Powered by VRIDDHI POS') + '\n';
        receipt += '\n\n\n'; // Feed for cutting
        
        return receipt;
    }
    
    /**
     * Print thermal bill
     */
    printThermalBill(orderData = null) {
        try {
            const billContent = this.generateThermalBill(orderData);
            
            // Create print window with thermal-specific styling
            const printWindow = window.open('', '_blank', 'width=300,height=600');
            
            if (!printWindow) {
                throw new Error('Could not open print window. Please allow popups.');
            }
            
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Thermal Receipt - ${this.businessName}</title>
                    <meta charset="UTF-8">
                    <style>
                        @page {
                            size: 58mm auto;
                            margin: 0;
                        }
                        
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        
                        body {
                            font-family: 'Courier New', monospace;
                            font-size: 11px;
                            line-height: 1.2;
                            color: #000;
                            background: #fff;
                            width: 58mm;
                            padding: 2mm;
                        }
                        
                        .receipt-content {
                            white-space: pre-line;
                            word-wrap: break-word;
                        }
                        
                        @media print {
                            body {
                                font-size: 10px;
                            }
                        }
                    </style>
                </head>
                <body>
                    <div class="receipt-content">${billContent}</div>
                    <script>
                        window.onload = function() {
                            window.print();
                            setTimeout(function() {
                                window.close();
                            }, 1000);
                        };
                    </script>
                </body>
                </html>
            `);
            
            printWindow.document.close();
            
            // Show success message
            this.showNotification('Bill sent to printer successfully!', 'success');
            
        } catch (error) {
            console.error('Print error:', error);
            this.showNotification('Print failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Format helpers
     */
    centerText(text) {
        const padding = Math.max(0, Math.floor((this.printWidth - text.length) / 2));
        return ' '.repeat(padding) + text;
    }
    
    leftRightText(left, right) {
        const availableSpace = this.printWidth - left.length;
        const rightText = right.substring(0, availableSpace);
        const padding = Math.max(1, availableSpace - rightText.length);
        return left + ' '.repeat(padding) + rightText;
    }
    
    formatItemLine(name, qty, amount) {
        // Format: "ItemName    Qty  Amount"
        const nameWidth = 16;
        const qtyWidth = 4;
        const amountWidth = this.printWidth - nameWidth - qtyWidth;
        
        const formattedName = name.substring(0, nameWidth).padEnd(nameWidth);
        const formattedQty = qty.substring(0, qtyWidth).padStart(qtyWidth);
        const formattedAmount = amount.substring(0, amountWidth).padStart(amountWidth);
        
        return formattedName + formattedQty + formattedAmount;
    }
    
    printLine(char = '-') {
        return char.repeat(this.printWidth);
    }
    
    formatDateTime(date) {
        const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Kolkata'
        };
        
        const formatted = new Intl.DateTimeFormat('en-IN', options).format(date);
        const [datePart, timePart] = formatted.split(', ');
        
        return {
            date: datePart,
            time: timePart
        };
    }
    
    generateBillNumber() {
        const now = new Date();
        const dateStr = now.getFullYear().toString().substr(-2) + 
                       (now.getMonth() + 1).toString().padStart(2, '0') + 
                       now.getDate().toString().padStart(2, '0');
        const timeStr = now.getHours().toString().padStart(2, '0') + 
                       now.getMinutes().toString().padStart(2, '0');
        return `V${dateStr}${timeStr}`;
    }
    
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Global function for easy access
function printThermalBill(orderData = null) {
    if (!window.thermalPrint) {
        window.thermalPrint = new ThermalPrintSystem();
    }
    
    try {
        window.thermalPrint.printThermalBill(orderData);
    } catch (error) {
        console.error('Thermal print error:', error);
        if (window.app) {
            window.app.showNotification('Unable to print: ' + error.message, 'error');
        }
    }
}

// Initialize thermal print system
document.addEventListener('DOMContentLoaded', () => {
    window.thermalPrint = new ThermalPrintSystem();
    console.log('Thermal Print System initialized');
});