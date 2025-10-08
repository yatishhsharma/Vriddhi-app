/**
 * Tap-and-Add Functionality
 * Modern button-based ordering system with touch support
 */

class TapAndAddSystem {
    constructor() {
        this.touchStartTime = 0;
        this.touchDuration = 0;
        this.longPressThreshold = 500; // milliseconds
        this.hapticEnabled = 'vibrate' in navigator;
        this.soundEnabled = true;
        this.animationSpeed = 200;
        
        this.init();
        console.log('🎯 Tap-and-Add System initialized');
    }

    init() {
        this.createTapStyles();
        this.setupGlobalEventListeners();
        this.initializeQuantityControls();
        this.setupQuickAdd();
    }

    createTapStyles() {
        const tapStyles = `
        <style>
        .tap-menu-item {
            position: relative;
            background: linear-gradient(145deg, #fff 0%, #f8f9fa 100%);
            border: 2px solid transparent;
            border-radius: 12px;
            padding: 16px;
            margin: 8px 0;
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            overflow: hidden;
        }

        .tap-menu-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 16px rgba(0,0,0,0.1);
            border-color: var(--primary-color);
        }

        .tap-menu-item:active,
        .tap-menu-item.tap-active {
            transform: translateY(0) scale(0.98);
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            background: linear-gradient(145deg, var(--primary-color) 0%, var(--primary-hover) 100%);
            color: white;
        }

        .tap-menu-item.tap-success {
            animation: tapSuccess 0.6s ease;
            background: linear-gradient(145deg, var(--success-color) 0%, #28a745 100%);
            color: white;
        }

        @keyframes tapSuccess {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }

        .tap-menu-item .item-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
        }

        .tap-menu-item .item-details {
            flex: 1;
        }

        .tap-menu-item .item-name {
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 4px;
        }

        .tap-menu-item .item-price {
            font-size: 14px;
            color: var(--text-secondary);
            font-weight: 500;
        }

        .tap-menu-item.tap-active .item-price {
            color: rgba(255,255,255,0.9);
        }

        .tap-menu-item .tap-counter {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .tap-count-display {
            display: flex;
            flex-direction: column;
            align-items: center;
            background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            min-width: 60px;
        }

        .count-number {
            font-size: 18px;
            font-weight: 700;
            line-height: 1;
        }

        .count-label {
            font-size: 10px;
            opacity: 0.8;
            margin-top: 2px;
        }

        .reset-btn {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: var(--warning-color);
            color: white;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            transition: all 0.2s ease;
        }

        .reset-btn:hover {
            background: var(--danger-color);
            transform: scale(1.1);
        }

        .reset-btn:active {
            transform: scale(0.95);
        }

        .tap-instruction {
            position: absolute;
            bottom: 8px;
            left: 50%;
            transform: translateX(-50%);
            text-align: center;
            font-size: 11px;
            color: var(--text-secondary);
            opacity: 0.7;
        }

        .tap-instruction span {
            display: block;
            font-weight: 600;
        }

        .tap-instruction small {
            font-size: 9px;
            margin-top: 2px;
            display: block;
        }

        .quick-add-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, var(--primary-color), var(--primary-hover));
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 600;
            opacity: 0;
            transform: scale(0.8);
            transition: all 0.3s ease;
            border-radius: 10px;
        }

        .tap-menu-item.quick-adding .quick-add-overlay {
            opacity: 1;
            transform: scale(1);
        }

        .tap-menu-item:hover .tap-instruction {
            opacity: 1;
        }

        .floating-quantity-indicator {
            position: fixed;
            background: var(--primary-color);
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 14px;
            pointer-events: none;
            z-index: 1000;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }

        .floating-quantity-indicator.show {
            opacity: 1;
            transform: translateY(0);
        }

        .long-press-indicator {
            position: absolute;
            bottom: 4px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 3px;
            background: var(--warning-color);
            border-radius: 2px;
            transition: width 0.5s ease;
        }

        .tap-menu-item.long-pressing .long-press-indicator {
            width: 80%;
        }

        .category-section {
            margin-bottom: 24px;
        }

        .category-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
            padding: 8px 0;
            border-bottom: 2px solid var(--primary-color);
        }

        .category-title {
            font-size: 18px;
            font-weight: 700;
            color: var(--primary-color);
        }

        .category-count {
            background: var(--primary-color);
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
        }

        .tap-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 12px;
        }

        @media (max-width: 768px) {
            .tap-grid {
                grid-template-columns: 1fr;
            }
            
            .tap-menu-item {
                padding: 12px;
            }
        }

        .order-summary-toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.3);
            z-index: 1000;
            transform: translateX(100%);
            transition: all 0.3s ease;
            max-width: 300px;
        }

        .order-summary-toast.show {
            transform: translateX(0);
        }

        .toast-content {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .toast-icon {
            font-size: 20px;
        }

        .toast-text {
            font-weight: 600;
        }
        </style>
        `;

        document.head.insertAdjacentHTML('beforeend', tapStyles);
    }

    setupGlobalEventListeners() {
        // Add global touch and mouse event listeners for better responsiveness
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // Keyboard shortcuts for power users
        document.addEventListener('keydown', this.handleKeyboard.bind(this));
    }

    handleTouchStart(event) {
        this.touchStartTime = Date.now();
        const element = event.target.closest('.tap-menu-item');
        if (element) {
            this.startLongPressTimer(element);
        }
    }

    handleTouchEnd(event) {
        this.touchDuration = Date.now() - this.touchStartTime;
        this.clearLongPressTimer();
        
        const element = event.target.closest('.tap-menu-item');
        if (element && this.touchDuration < this.longPressThreshold) {
            this.handleQuickTap(element);
        }
    }

    handleMouseDown(event) {
        const element = event.target.closest('.tap-menu-item');
        if (element) {
            this.startLongPressTimer(element);
        }
    }

    handleMouseUp(event) {
        this.clearLongPressTimer();
        
        const element = event.target.closest('.tap-menu-item');
        if (element) {
            this.handleQuickTap(element);
        }
    }

    handleKeyboard(event) {
        // Quick keyboard shortcuts for menu items
        if (event.key >= '1' && event.key <= '9' && event.ctrlKey) {
            event.preventDefault();
            const index = parseInt(event.key) - 1;
            const menuItems = document.querySelectorAll('.tap-menu-item');
            if (menuItems[index]) {
                this.handleQuickTap(menuItems[index]);
            }
        }
    }

    startLongPressTimer(element) {
        this.longPressTimer = setTimeout(() => {
            this.handleLongPress(element);
        }, this.longPressThreshold);
        
        element.classList.add('long-pressing');
    }

    clearLongPressTimer() {
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }
        
        document.querySelectorAll('.long-pressing').forEach(el => {
            el.classList.remove('long-pressing');
        });
    }

    handleQuickTap(element) {
        const itemCode = element.dataset.itemCode;
        if (!itemCode) return;

        // Increment the tap count for this item
        const currentCount = this.getTapCount(itemCode);
        const newCount = currentCount + 1;
        
        this.setTapCount(itemCode, newCount);
        this.updateItemDisplay(itemCode, newCount);
        
        this.performHapticFeedback();
        this.playTapSound();
        this.addVisualFeedback(element);
        
        // Directly add to order
        this.addToOrder(itemCode, 1);
        
        // Show floating indicator with current count
        this.showFloatingIndicator(element, `+1 (${newCount})`);
        
        console.log(`🎯 Tap count: ${itemCode} = ${newCount}`);
    }

    handleLongPress(element) {
        const itemCode = element.dataset.itemCode;
        if (!itemCode) return;

        this.performHapticFeedback('heavy');
        this.playLongPressSound();
        
        // Show quantity selector for bulk adding
        this.showQuantitySelector(element, itemCode);
        
        console.log(`🎯 Long press: Opening bulk quantity selector for ${itemCode}`);
    }

    initializeQuantityControls() {
        // Initialize quantity controls for existing menu items
        this.updateMenuDisplay();
    }

    updateMenuDisplay() {
        const menuContainer = document.getElementById('menuItems');
        if (!menuContainer) return;

        // Clear existing content
        menuContainer.innerHTML = '';

        // Group menu items by category
        const categories = this.groupMenuByCategory();

        // Render each category
        Object.entries(categories).forEach(([category, items]) => {
            const categorySection = this.createCategorySection(category, items);
            menuContainer.appendChild(categorySection);
        });
    }

    groupMenuByCategory() {
        const categories = {};
        
        Object.entries(MENU).forEach(([code, item]) => {
            const category = item.category || 'Other';
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push({ code, ...item });
        });
        
        return categories;
    }

    createCategorySection(category, items) {
        const section = document.createElement('div');
        section.className = 'category-section';
        
        section.innerHTML = `
            <div class="category-header">
                <h3 class="category-title">${category}</h3>
                <span class="category-count">${items.length} items</span>
            </div>
            <div class="tap-grid">
                ${items.map(item => this.createTapMenuItem(item)).join('')}
            </div>
        `;
        
        return section;
    }

    createTapMenuItem(item) {
        const currentCount = this.getTapCount(item.code);
        
        return `
            <div class="tap-menu-item" data-item-code="${item.code}">
                <div class="item-info">
                    <div class="item-details">
                        <div class="item-name">${item.name}</div>
                        <div class="item-price">₹${item.price}</div>
                    </div>
                    <div class="tap-counter">
                        <div class="tap-count-display" id="count-${item.code}">
                            <span class="count-number">${currentCount}</span>
                            <span class="count-label">taps</span>
                        </div>
                        ${currentCount > 0 ? `
                        <div class="reset-btn" onclick="window.tapAndAdd.resetCount('${item.code}')" title="Reset count">
                            <i class="fas fa-undo"></i>
                        </div>
                        ` : ''}
                    </div>
                </div>
                <div class="tap-instruction">
                    <span>Tap to add</span>
                    <small>Long press for options</small>
                </div>
                <div class="long-press-indicator"></div>
            </div>
        `;
    }

    // Long press handler for bulk quantity selection
    handleLongPressQuantity(itemCode) {
        this.showQuantitySelector(document.querySelector(`[data-item-code="${itemCode}"]`), itemCode);
    }

    getTapCount(itemCode) {
        // Check if there's a tap count stored in sessionStorage or use 0
        const stored = sessionStorage.getItem(`tap_count_${itemCode}`);
        return stored ? parseInt(stored) : 0;
    }

    setTapCount(itemCode, count) {
        if (count <= 0) {
            sessionStorage.removeItem(`tap_count_${itemCode}`);
        } else {
            sessionStorage.setItem(`tap_count_${itemCode}`, count.toString());
        }
    }
    
    resetCount(itemCode) {
        this.setTapCount(itemCode, 0);
        this.updateItemDisplay(itemCode, 0);
        this.performHapticFeedback();
        
        // Show reset confirmation
        const element = document.querySelector(`[data-item-code="${itemCode}"]`);
        this.showFloatingIndicator(element, 'Reset');
        
        console.log(`🎯 Reset count for ${itemCode}`);
    }

    updateItemDisplay(itemCode, count) {
        const countDisplay = document.getElementById(`count-${itemCode}`);
        if (countDisplay) {
            const numberSpan = countDisplay.querySelector('.count-number');
            if (numberSpan) {
                numberSpan.textContent = count;
            }
        }
        
        // Refresh the entire item to show/hide reset button
        if (count === 0) {
            this.refreshMenuItem(itemCode);
        } else {
            // Just update the reset button visibility
            const element = document.querySelector(`[data-item-code="${itemCode}"]`);
            const resetBtn = element.querySelector('.reset-btn');
            
            if (count > 0 && !resetBtn) {
                this.refreshMenuItem(itemCode);
            }
        }
    }

    refreshMenuItem(itemCode) {
        const element = document.querySelector(`[data-item-code="${itemCode}"]`);
        if (element && MENU[itemCode]) {
            const newElement = document.createElement('div');
            newElement.innerHTML = this.createTapMenuItem({ code: itemCode, ...MENU[itemCode] });
            element.replaceWith(newElement.firstElementChild);
        }
    }

    addToOrder(itemCode, quantity) {
        // Add to current order (integrate with existing order management)
        if (window.orderManager) {
            window.orderManager.addItem(itemCode, quantity);
        }
        
        // Also update manual order page if active
        if (window.posApp && window.posApp.currentPage === 'manual-order') {
            this.updateManualOrderDisplay();
        }
    }

    updateManualOrderDisplay() {
        // Refresh the manual order display
        if (window.orderManager) {
            const orderTable = document.getElementById('manualOrderTable');
            const orderTotal = document.getElementById('manualOrderTotal');
            
            if (orderTable && orderTotal) {
                const currentOrder = window.orderManager.getCurrentOrder();
                orderTable.innerHTML = this.generateOrderTable(currentOrder.items);
                orderTotal.innerHTML = `<strong>Total: ₹${currentOrder.total}</strong>`;
            }
        }
    }

    generateOrderTable(items) {
        if (items.length === 0) {
            return '<p class="empty-order">No items in order</p>';
        }
        
        return `
            <table class="enhanced-order-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map((item, index) => `
                        <tr>
                            <td class="item-name">${item.name}</td>
                            <td class="item-qty">${item.quantity}</td>
                            <td class="item-price">₹${item.price}</td>
                            <td class="item-total">₹${item.total}</td>
                            <td class="item-action">
                                <button class="remove-item-btn" onclick="window.orderManager.removeItem(${index})" title="Remove">
                                    <i class="fas fa-times"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    showQuantitySelector(element, itemCode) {
        // Create a modal quantity selector for long press
        const modal = document.createElement('div');
        modal.className = 'modal fade show';
        modal.innerHTML = `
            <div class="modal-dialog modal-sm">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Select Quantity</h5>
                        <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
                    </div>
                    <div class="modal-body text-center">
                        <h6>${MENU[itemCode]?.name}</h6>
                        <p class="text-muted">₹${MENU[itemCode]?.price}</p>
                        <div class="quantity-selector">
                            <div class="d-flex justify-content-center align-items-center gap-3 my-3">
                                <button class="btn btn-outline-primary btn-sm" onclick="window.tapAndAdd.adjustModalQuantity(-1)">-</button>
                                <span class="quantity-display fs-4 fw-bold" id="modalQuantity">1</span>
                                <button class="btn btn-outline-primary btn-sm" onclick="window.tapAndAdd.adjustModalQuantity(1)">+</button>
                            </div>
                            <div class="quick-quantities mt-3">
                                <button class="btn btn-sm btn-outline-secondary me-2" onclick="window.tapAndAdd.setModalQuantity(2)">2</button>
                                <button class="btn btn-sm btn-outline-secondary me-2" onclick="window.tapAndAdd.setModalQuantity(5)">5</button>
                                <button class="btn btn-sm btn-outline-secondary me-2" onclick="window.tapAndAdd.setModalQuantity(10)">10</button>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="window.tapAndAdd.addFromModal('${itemCode}')">Add to Order</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.currentModal = modal;
        this.modalQuantity = 1;
    }

    adjustModalQuantity(delta) {
        this.modalQuantity = Math.max(1, this.modalQuantity + delta);
        const display = document.getElementById('modalQuantity');
        if (display) {
            display.textContent = this.modalQuantity;
        }
    }

    setModalQuantity(quantity) {
        this.modalQuantity = Math.max(1, quantity);
        const display = document.getElementById('modalQuantity');
        if (display) {
            display.textContent = this.modalQuantity;
        }
    }

    addFromModal(itemCode) {
        // Add to tap count and order
        const currentCount = this.getTapCount(itemCode);
        const newCount = currentCount + this.modalQuantity;
        
        this.setTapCount(itemCode, newCount);
        this.updateItemDisplay(itemCode, newCount);
        this.addToOrder(itemCode, this.modalQuantity);
        
        if (this.currentModal) {
            this.currentModal.remove();
        }
        
        // Show success feedback
        this.showOrderToast(`Added ${this.modalQuantity}x ${MENU[itemCode]?.name} to order (${newCount} total taps)`);
        this.performHapticFeedback('heavy');
        
        console.log(`🎯 Bulk added ${this.modalQuantity}x ${itemCode} (total taps: ${newCount})`);
    }

    showFloatingIndicator(element, text) {
        const rect = element.getBoundingClientRect();
        const indicator = document.createElement('div');
        indicator.className = 'floating-quantity-indicator';
        indicator.textContent = text;
        
        // Position near the tapped element
        indicator.style.left = (rect.left + rect.width / 2) + 'px';
        indicator.style.top = (rect.top - 40) + 'px';
        
        document.body.appendChild(indicator);
        
        // Animate in
        setTimeout(() => indicator.classList.add('show'), 10);
        
        // Remove after animation
        setTimeout(() => {
            indicator.classList.remove('show');
            setTimeout(() => indicator.remove(), 300);
        }, 1500);
    }

    showOrderToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.order-summary-toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = 'order-summary-toast';
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-check-circle toast-icon"></i>
                <div class="toast-text">${message}</div>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Hide and remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    addVisualFeedback(element, type = 'active') {
        element.classList.add(`tap-${type}`);
        
        setTimeout(() => {
            element.classList.remove(`tap-${type}`);
        }, type === 'success' ? 600 : 200);
    }

    performHapticFeedback(intensity = 'light') {
        if (!this.hapticEnabled) return;
        
        const patterns = {
            light: 50,
            medium: [100],
            heavy: [200]
        };
        
        try {
            navigator.vibrate(patterns[intensity] || patterns.light);
        } catch (e) {
            // Silently fail if haptic feedback not supported
        }
    }

    playTapSound() {
        if (!this.soundEnabled) return;
        this.playSound(800, 0.1, 0.1);
    }

    playLongPressSound() {
        if (!this.soundEnabled) return;
        this.playSound(600, 0.15, 0.2);
    }

    playSound(frequency, volume, duration) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            gainNode.gain.value = volume;
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + duration);
        } catch (e) {
            // Silently fail if audio not supported
        }
    }

    setupQuickAdd() {
        // Setup keyboard shortcuts and other quick add methods
        document.addEventListener('keydown', (event) => {
            if (event.altKey && event.key >= '1' && event.key <= '9') {
                event.preventDefault();
                const quickQuantity = parseInt(event.key);
                const activeItem = document.querySelector('.tap-menu-item:hover');
                if (activeItem) {
                    const itemCode = activeItem.dataset.itemCode;
                    this.addToOrder(itemCode, quickQuantity);
                    this.showOrderToast(`Added ${quickQuantity}x ${MENU[itemCode]?.name} to order`);
                }
            }
        });
        
        console.log('🎯 Quick add shortcuts enabled (Alt + 1-9)');
    }

    // Public API methods
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        console.log(`🔊 Sound ${this.soundEnabled ? 'enabled' : 'disabled'}`);
        return this.soundEnabled;
    }
    
    showTapCountStatus() {
        const summary = this.getTapSummary();
        const statusText = Object.keys(summary.items).length > 0 ? 
            `${summary.totalTaps} items tapped (₹${summary.totalAmount})` : 
            'No items tapped yet';
            
        this.showOrderToast(statusText);
        return summary;
    }

    clearAllTapCounts() {
        // Clear all stored tap counts
        Object.keys(sessionStorage).forEach(key => {
            if (key.startsWith('tap_count_')) {
                sessionStorage.removeItem(key);
            }
        });
        
        // Refresh display
        this.updateMenuDisplay();
        console.log('🎯 All tap counts cleared');
        
        // Show confirmation
        this.showOrderToast('All tap counts have been reset');
    }

    getTapSummary() {
        const summary = {};
        let totalTaps = 0;
        let totalAmount = 0;
        
        Object.keys(sessionStorage).forEach(key => {
            if (key.startsWith('tap_count_')) {
                const itemCode = key.replace('tap_count_', '');
                const tapCount = parseInt(sessionStorage.getItem(key));
                
                if (tapCount > 0 && MENU[itemCode]) {
                    summary[itemCode] = {
                        name: MENU[itemCode].name,
                        taps: tapCount,
                        price: MENU[itemCode].price,
                        total: tapCount * MENU[itemCode].price
                    };
                    totalTaps += tapCount;
                    totalAmount += summary[itemCode].total;
                }
            }
        });
        
        return {
            items: summary,
            totalTaps,
            totalAmount
        };
    }
}

// Initialize Tap-and-Add System
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.tapAndAdd = new TapAndAddSystem();
        console.log('🎯 Tap-and-Add System ready');
    }, 1000);
});

// Export for use in other modules
window.TapAndAddSystem = TapAndAddSystem;