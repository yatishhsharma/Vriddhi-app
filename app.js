/**
 * Main Application Controller
 * Handles navigation, UI state, and core functionality
 */

class POSApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentOrder = [];
        this.totalAmount = 0;
        this.isVoiceActive = false;
        this.voiceRecognition = null;
        this.customerName = '';
        this.initializationComplete = false;
        
        try {
            this.init();
        } catch (error) {
            console.error('Error initializing POS app:', error);
            this.handleInitializationError(error);
        }
    }

    init() {
        try {
            console.log('Initializing POS App...');
            
            // Initialize in steps with error handling
            this.setupEventListeners();
            console.log('Event listeners set up');
            
            this.updateDateTime();
            console.log('Date/time updated');
            
            this.loadDashboardData();
            console.log('Dashboard data loaded');
            
            this.initializeMenu();
            console.log('Menu initialized');
            
            this.initializationComplete = true;
            console.log('Initialization complete');
            
            // Hide loading screen after successful initialization
            this.hideLoadingScreen();
            
            // Update time every minute
            setInterval(() => this.updateDateTime(), 60000);
            
        } catch (error) {
            console.error('Error during initialization:', error);
            this.handleInitializationError(error);
        }
    }
    
    handleInitializationError(error) {
        console.error('POS App initialization failed:', error);
        
        // Still try to hide loading screen so user isn't stuck
        this.hideLoadingScreen();
        
        // Show error message to user
        setTimeout(() => {
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #fee2e2;
                border: 1px solid #fecaca;
                color: #dc2626;
                padding: 20px;
                border-radius: 8px;
                z-index: 10000;
                max-width: 500px;
                text-align: center;
            `;
            errorDiv.innerHTML = `
                <h3>🚨 App Initialization Error</h3>
                <p>The POS application failed to initialize properly.</p>
                <p>Error: ${error.message}</p>
                <button onclick="location.reload()" style="
                    background: #dc2626;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-top: 10px;
                ">Reload Page</button>
            `;
            document.body.appendChild(errorDiv);
        }, 500);
    }

    setupEventListeners() {
        // Navigation - use event delegation for better reliability
        document.addEventListener('click', (e) => {
            // Handle navigation items
            const navItem = e.target.closest('.nav-item');
            if (navItem && navItem.dataset.page) {
                e.preventDefault();
                console.log('Navigation clicked:', navItem.dataset.page);
                this.navigateToPage(navItem.dataset.page);
                return;
            }
            
            // Handle action buttons
            const actionBtn = e.target.closest('.action-btn');
            if (actionBtn && actionBtn.dataset.page) {
                e.preventDefault();
                console.log('Action button clicked:', actionBtn.dataset.page);
                this.navigateToPage(actionBtn.dataset.page);
                return;
            }
        });

        // Quick action buttons are now handled by event delegation above

        // Menu toggle
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Global search
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            globalSearch.addEventListener('input', (e) => {
                this.handleGlobalSearch(e.target.value);
            });
        }

        // Voice button
        const globalVoiceBtn = document.getElementById('globalVoiceBtn');
        if (globalVoiceBtn) {
            globalVoiceBtn.addEventListener('click', () => {
                this.toggleVoiceRecognition();
            });
        }

        // Modal close - handle multiple modals
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });

        // Overlay click
        const overlay = document.getElementById('overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.closeSidebar();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    navigateToPage(pageName) {
        console.log(`Navigating to page: ${pageName}`);
        
        try {
            // Hide all pages
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
    
            // Show selected page
            const targetPage = document.getElementById(`page-${pageName}`);
            if (targetPage) {
                targetPage.classList.add('active');
                this.currentPage = pageName;
                console.log(`Successfully navigated to: ${pageName}`);
            } else {
                console.error(`Page not found: page-${pageName}`);
                this.showNotification(`Page not found: ${pageName}`, 'error');
                return;
            }
    
            // Update navigation state
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            const activeNavItem = document.querySelector(`[data-page="${pageName}"]`);
            if (activeNavItem) {
                activeNavItem.classList.add('active');
            }
    
            // Close sidebar on mobile
            this.closeSidebar();
    
            // Load page-specific data
            this.loadPageData(pageName);
            
        } catch (error) {
            console.error('Error navigating to page:', error);
            this.showNotification(`Navigation error: ${error.message}`, 'error');
        }
    }

    loadPageData(pageName) {
        switch (pageName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'voice-order':
                this.initializeVoiceOrder();
                break;
            case 'manual-order':
                this.initializeManualOrder();
                break;
            case 'menu':
                this.initializeMenuPage();
                break;
            case 'customers':
                this.initializeCustomersPage();
                break;
            case 'balances':
                this.initializeBalancesPage();
                break;
            case 'payments':
                this.initializePaymentsPage();
                break;
            case 'search':
                this.initializeSearchPage();
                break;
            case 'recent-bills':
                this.initializeRecentBillsPage();
                break;
            case 'reports':
                this.initializeReportsPage();
                break;
            case 'export':
                this.initializeExportPage();
                break;
            case 'settings':
                this.initializeSettingsPage();
                break;
            // Admin Panel Pages
            case 'admin-products':
                this.initializeAdminProducts();
                break;
            case 'admin-categories':
                this.initializeAdminCategories();
                break;
            case 'admin-inventory':
                this.initializeAdminInventory();
                break;
            case 'order-tracking':
                this.initializeOrderTracking();
                break;
            case 'daily-reports':
                this.initializeDailyReports();
                break;
            case 'analytics':
                this.initializeAnalytics();
                break;
            case 'search':
                this.initializeSearch();
                break;
        }
    }

    loadDashboardData() {
        // Load today's stats
        this.loadTodayStats();
        
        // Load recent activity
        this.loadRecentActivity();
    }

    async loadTodayStats() {
        try {
            // Get real stats from data manager
            const stats = window.dataManager ? window.dataManager.getStats() : {
                todaySales: 0,
                todayOrders: 0,
                totalCustomers: 0
            };
            
            // Get pending balances
            const balances = window.dataManager ? window.dataManager.getAllBalances() : {};
            const pendingAmount = Object.values(balances)
                .filter(balance => balance.balance < 0)
                .reduce((sum, balance) => sum + Math.abs(balance.balance), 0);

            // Update UI
            document.getElementById('todaySales').textContent = `₹${stats.todaySales.toFixed(2)}`;
            document.getElementById('todayOrders').textContent = stats.todayOrders;
            document.getElementById('pendingAmount').textContent = `₹${pendingAmount.toFixed(2)}`;
            document.getElementById('totalCustomers').textContent = stats.totalCustomers;

            console.log('Dashboard stats updated:', stats);
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
            this.showNotification('Error loading dashboard data', 'error');
        }
    }

    loadRecentActivity() {
        const activities = [
            {
                icon: 'fas fa-plus-circle',
                text: 'System initialized',
                time: new Date().toLocaleTimeString()
            },
            {
                icon: 'fas fa-shopping-cart',
                text: 'New order processed - ₹150',
                time: '2 minutes ago'
            },
            {
                icon: 'fas fa-credit-card',
                text: 'Payment received - ₹200',
                time: '5 minutes ago'
            }
        ];

        const activityList = document.getElementById('recentActivity');
        activityList.innerHTML = '';

        activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <p><strong>${activity.text}</strong></p>
                    <span class="activity-time">${activity.time}</span>
                </div>
            `;
            activityList.appendChild(activityItem);
        });
    }

    initializeMenu() {
        try {
            // Check if MENU_DATA is available
            if (typeof MENU_DATA === 'undefined') {
                console.warn('MENU_DATA is not available yet, deferring menu initialization');
                // Try again after a short delay
                setTimeout(() => {
                    if (typeof MENU_DATA !== 'undefined') {
                        this.populateMenuItems();
                    } else {
                        console.error('MENU_DATA still not available');
                    }
                }, 100);
                return;
            }
            
            // Populate menu items for manual order
            this.populateMenuItems();
        } catch (error) {
            console.error('Error initializing menu:', error);
        }
    }

    populateMenuItems() {
        try {
            const menuGrid = document.getElementById('menuItemsGrid');
            if (!menuGrid) {
                console.warn('Menu grid element not found');
                return;
            }

            // Check if MENU_DATA is available
            if (typeof MENU_DATA === 'undefined' || !MENU_DATA) {
                console.warn('MENU_DATA not available for menu population');
                menuGrid.innerHTML = '<p class="no-items">Menu data loading...</p>';
                return;
            }

            // Initialize with food items by default
            this.displayMenuItemsByCategory('food');
            
            // Set up category button event listeners
            this.setupCategoryButtons();
        } catch (error) {
            console.error('Error populating menu items:', error);
        }
    }
    
    setupCategoryButtons() {
        const categoryButtons = document.querySelectorAll('.category-btn');
        categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons
                categoryButtons.forEach(button => button.classList.remove('active'));
                // Add active class to clicked button
                e.target.classList.add('active');
                
                // Display items for selected category
                const category = e.target.dataset.category;
                this.displayMenuItemsByCategory(category);
            });
        });
    }
    
    displayMenuItemsByCategory(category) {
        try {
            const menuGrid = document.getElementById('menuItemsGrid');
            if (!menuGrid) return;
            
            // Clear existing items
            menuGrid.innerHTML = '';
            
            // Check if MENU_DATA is available
            if (typeof MENU_DATA === 'undefined' || !MENU_DATA) {
                menuGrid.innerHTML = '<p class="no-items">Menu data not available</p>';
                return;
            }
            
            // Filter items by category
            const filteredItems = Object.values(MENU_DATA).filter(item => item.category === category);
            
            if (filteredItems.length === 0) {
                menuGrid.innerHTML = `<p class="no-items">No items found in ${category} category</p>`;
                return;
            }
            
            // Create menu items for selected category
            filteredItems.forEach(item => {
                const menuItem = this.createMenuItem(item);
                menuGrid.appendChild(menuItem);
            });
        } catch (error) {
            console.error('Error displaying menu items by category:', error);
        }
    }

    createMenuItem(item) {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.dataset.code = item.code;
        menuItem.dataset.name = item.name;
        menuItem.dataset.price = item.price;
        menuItem.innerHTML = `
            <h4>${item.name}</h4>
            <div class="price">₹${item.price}</div>
            <div class="code">Code: ${item.code}</div>
        `;
        
        menuItem.addEventListener('click', () => {
            this.selectMenuItem(item);
        });

        return menuItem;
    }

    selectMenuItem(item) {
        // Remove previous selection
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('selected');
        });

        // Select current item
        event.currentTarget.classList.add('selected');

        // Show quantity controls
        this.showQuantityControls(item);
    }

    showQuantityControls(item) {
        const quantityControls = document.getElementById('quantityControls');
        const selectedItemName = document.getElementById('selectedItemName');
        const addToOrderBtn = document.getElementById('addToOrderBtn');

        if (quantityControls) {
            quantityControls.classList.remove('hidden');
            selectedItemName.textContent = item.name;
            
            // Set up add to order button
            addToOrderBtn.onclick = () => {
                const quantity = parseInt(document.getElementById('itemQuantity').value);
                this.addToOrder(item, quantity);
            };
        }
    }

    addToOrder(item, quantity) {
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

        this.updateOrderDisplay();
        this.showNotification(`${quantity} x ${item.name} added to order`, 'success');
    }

    updateOrderDisplay() {
        // Update manual order display
        this.updateManualOrderDisplay();
        
        // Update voice order display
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

        // Calculate total
        this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);

        // Update order items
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
                <button class="remove-item" onclick="app.removeFromOrder(${index})">×</button>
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

        // Calculate total
        this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);

        // Create table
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

    removeFromOrder(index) {
        this.currentOrder.splice(index, 1);
        this.updateOrderDisplay();
        this.showNotification('Item removed from order', 'info');
    }

    clearOrder() {
        this.currentOrder = [];
        this.totalAmount = 0;
        this.updateOrderDisplay();
        this.showNotification('Order cleared', 'info');
    }
    
    changeQuantity(delta) {
        const quantityInput = document.getElementById('itemQuantity');
        if (quantityInput) {
            const currentValue = parseInt(quantityInput.value) || 1;
            const newValue = Math.max(1, currentValue + delta);
            quantityInput.value = newValue;
        }
    }
    
    setQuantity(quantity) {
        const quantityInput = document.getElementById('itemQuantity');
        if (quantityInput) {
            quantityInput.value = Math.max(1, quantity);
        }
    }

    processOrder() {
        if (this.currentOrder.length === 0) {
            this.showNotification('No items in order to process', 'warning');
            return;
        }

        // Show order processing modal
        this.showOrderModal();
    }

    showOrderModal() {
        const modal = document.getElementById('orderModal');
        const modalBody = document.getElementById('orderModalBody');
        
        if (!modal || !modalBody) return;

        // Create order processing form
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
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Balance">Balance</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="paymentStatus">Payment Status:</label>
                    <select id="paymentStatus" required>
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                    </select>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="app.submitOrder()">Process Order</button>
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

        if (!window.dataManager) {
            this.showNotification('Data manager not available', 'error');
            return;
        }

        try {
            // Create order data
            const orderData = {
                customerName: customerName.trim(),
                items: this.currentOrder,
                totalAmount: this.totalAmount,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus
            };

            // Save order using data manager
            const savedOrder = window.dataManager.addOrder(orderData);
            console.log('Order saved:', savedOrder);
            
            // Create bill record
            const billData = {
                orderId: savedOrder.id,
                customerName: customerName.trim(),
                items: this.currentOrder,
                totalAmount: this.totalAmount,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus
            };
            window.dataManager.addBill(billData);
            
            // Show success message
            this.showNotification(
                `Order processed successfully! Order ID: ${savedOrder.id}`, 
                'success'
            );
            
            // Clear order and close modal
            this.clearOrder();
            this.closeModal();
            
            // Update dashboard with real data
            this.loadDashboardData();

        } catch (error) {
            console.error('Error processing order:', error);
            this.showNotification('Error processing order: ' + error.message, 'error');
        }
    }

    closeModal() {
        const modal = document.getElementById('orderModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        
        if (sidebar && overlay) {
            const isActive = sidebar.classList.contains('active');
            
            if (isActive) {
                // Close sidebar
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
                console.log('Sidebar closed');
            } else {
                // Open sidebar
                sidebar.classList.add('active');
                overlay.classList.add('active');
                console.log('Sidebar opened');
            }
        } else {
            console.warn('Sidebar or overlay element not found');
        }
    }

    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        
        if (sidebar && overlay) {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            console.log('Sidebar closed via closeSidebar()');
        } else {
            console.warn('Sidebar or overlay element not found in closeSidebar()');
        }
    }

    handleGlobalSearch(query) {
        if (query.length < 2) return;

        // Implement global search functionality
        console.log('Searching for:', query);
        // This would typically search across customers, bills, items, etc.
    }

    toggleVoiceRecognition() {
        if (window.voiceSystem) {
            window.voiceSystem.toggleListening();
        } else {
            this.showNotification('Voice recognition system not available', 'error');
            console.warn('Voice recognition system not loaded');
        }
    }

    startVoiceRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showNotification('Voice recognition not supported in this browser', 'warning');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.voiceRecognition = new SpeechRecognition();
        
        this.voiceRecognition.continuous = true;
        this.voiceRecognition.interimResults = false;
        this.voiceRecognition.lang = 'en-IN';

        this.voiceRecognition.onstart = () => {
            this.isVoiceActive = true;
            this.updateVoiceStatus('Listening...', true);
            this.showNotification('Voice recognition started', 'success');
        };

        this.voiceRecognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript;
            this.processVoiceCommand(transcript);
        };

        this.voiceRecognition.onerror = (event) => {
            console.error('Voice recognition error:', event.error);
            this.showNotification('Voice recognition error: ' + event.error, 'error');
            this.stopVoiceRecognition();
        };

        this.voiceRecognition.onend = () => {
            this.stopVoiceRecognition();
        };

        this.voiceRecognition.start();
    }

    stopVoiceRecognition() {
        if (this.voiceRecognition) {
            this.voiceRecognition.stop();
            this.voiceRecognition = null;
        }
        
        this.isVoiceActive = false;
        this.updateVoiceStatus('Voice recognition stopped', false);
    }

    updateVoiceStatus(message, isActive) {
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceStatusText = document.getElementById('voiceStatusText');
        
        if (voiceStatus && voiceStatusText) {
            voiceStatusText.textContent = message;
            voiceStatus.classList.toggle('hidden', !isActive);
        }
    }

    processVoiceCommand(transcript) {
        console.log('Voice command:', transcript);
        
        // Check for activation keywords
        if (this.checkActivationKeyword(transcript)) {
            this.showNotification('Voice ordering activated!', 'success');
            return;
        }

        // Process voice command for adding items
        this.parseVoiceCommand(transcript);
    }

    checkActivationKeyword(text) {
        const textLower = text.toLowerCase();
        return ACTIVATION_KEYWORDS.some(keyword => textLower.includes(keyword));
    }

    parseVoiceCommand(text) {
        // Simple voice command parsing
        const words = text.toLowerCase().split(' ');
        let quantity = 1;
        let itemWords = [];

        // Extract quantity
        for (let i = 0; i < words.length; i++) {
            if (WORD_TO_NUMBER[words[i]]) {
                quantity = WORD_TO_NUMBER[words[i]];
            } else if (!isNaN(words[i])) {
                quantity = parseInt(words[i]);
            } else {
                itemWords.push(words[i]);
            }
        }

        const itemText = itemWords.join(' ');
        const productCode = this.findProductByAlias(itemText);

        if (productCode && MENU_DATA[productCode]) {
            const item = MENU_DATA[productCode];
            this.addToOrder(item, quantity);
            this.showNotification(`Added ${quantity} x ${item.name}`, 'success');
        } else {
            this.showNotification('Item not found: ' + itemText, 'warning');
        }
    }

    findProductByAlias(text) {
        const normalizedText = text.toLowerCase().trim();
        return PRODUCT_ALIASES[normalizedText] || null;
    }

    handleKeyboardShortcuts(e) {
        // Ctrl + 1-9 for quick navigation
        if (e.ctrlKey && e.key >= '1' && e.key <= '9') {
            e.preventDefault();
            const pages = ['dashboard', 'voice-order', 'manual-order', 'menu', 'customers', 'balances', 'payments', 'search', 'recent-bills'];
            const pageIndex = parseInt(e.key) - 1;
            if (pages[pageIndex]) {
                this.navigateToPage(pages[pageIndex]);
            }
        }

        // Escape to close modals/sidebar
        if (e.key === 'Escape') {
            this.closeModal();
            this.closeSidebar();
        }

        // Space to toggle voice recognition
        if (e.code === 'Space' && e.ctrlKey) {
            e.preventDefault();
            this.toggleVoiceRecognition();
        }
    }

    updateDateTime() {
        const now = new Date();
        const timeElement = document.getElementById('currentTime');
        const dateElement = document.getElementById('currentDate');
        
        if (timeElement) {
            timeElement.textContent = now.toLocaleTimeString();
        }
        
        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString();
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        const app = document.getElementById('app');
        
        if (loadingScreen && app) {
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    app.classList.remove('hidden');
                }, 500);
            }, 2000);
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Page-specific initialization methods
    initializeVoiceOrder() {
        this.customerName = document.getElementById('voiceCustomerName')?.value || '';
        
        // Initialize voice order specific controls
        const startVoiceBtn = document.getElementById('startVoiceListening');
        const stopVoiceBtn = document.getElementById('stopVoiceListening');
        
        if (startVoiceBtn) {
            startVoiceBtn.addEventListener('click', () => {
                if (window.voiceSystem) {
                    window.voiceSystem.startListening();
                } else {
                    this.showNotification('Voice recognition system not available', 'error');
                }
            });
        }
        
        if (stopVoiceBtn) {
            stopVoiceBtn.addEventListener('click', () => {
                if (window.voiceSystem) {
                    window.voiceSystem.stopListening();
                } else {
                    this.showNotification('Voice recognition system not available', 'error');
                }
            });
        }
        
        // Set up voice customer name input listener
        const customerNameInput = document.getElementById('voiceCustomerName');
        if (customerNameInput) {
            customerNameInput.addEventListener('input', (e) => {
                this.customerName = e.target.value;
            });
        }
    }

    initializeManualOrder() {
        this.customerName = document.getElementById('manualCustomerName')?.value || '';
        
        // Set up manual order event listeners
        const processManualOrderBtn = document.getElementById('processManualOrder');
        if (processManualOrderBtn) {
            processManualOrderBtn.addEventListener('click', () => {
                this.processOrder();
            });
        }
        
        // Initialize quantity controls
        this.initializeQuantityControls();
        
        // Initialize category buttons
        this.setupCategoryButtons();
    }
    
    initializeQuantityControls() {
        // Quantity control buttons
        const minusBtn = document.querySelector('.qty-btn[onclick="changeQuantity(-1)"]');
        const plusBtn = document.querySelector('.qty-btn[onclick="changeQuantity(1)"]');
        
        if (minusBtn) {
            minusBtn.removeAttribute('onclick');
            minusBtn.addEventListener('click', () => this.changeQuantity(-1));
        }
        
        if (plusBtn) {
            plusBtn.removeAttribute('onclick');
            plusBtn.addEventListener('click', () => this.changeQuantity(1));
        }
        
        // Quantity preset buttons
        document.querySelectorAll('.qty-preset').forEach(btn => {
            const quantity = parseInt(btn.textContent);
            btn.removeAttribute('onclick');
            btn.addEventListener('click', () => this.setQuantity(quantity));
        });
    }

    initializeMenuPage() {
        this.populateMenuPage();
    }

    populateMenuPage() {
        const menuGrid = document.getElementById('fullMenuGrid');
        if (!menuGrid) return;

        // Clear existing content
        menuGrid.innerHTML = '';

        // Group items by category
        const foodItems = Object.values(MENU_DATA).filter(item => item.category === 'food');
        const cigaretteItems = Object.values(MENU_DATA).filter(item => item.category === 'cigarettes');

        // Create food section
        const foodSection = document.createElement('div');
        foodSection.className = 'menu-section';
        foodSection.innerHTML = '<h3>🍽️ Food Items</h3>';
        
        const foodGrid = document.createElement('div');
        foodGrid.className = 'menu-grid';
        foodItems.forEach(item => {
            foodGrid.appendChild(this.createMenuDisplayItem(item));
        });
        foodSection.appendChild(foodGrid);

        // Create cigarette section
        const cigaretteSection = document.createElement('div');
        cigaretteSection.className = 'menu-section';
        cigaretteSection.innerHTML = '<h3>🚬 Cigarettes</h3>';
        
        const cigaretteGrid = document.createElement('div');
        cigaretteGrid.className = 'menu-grid';
        cigaretteItems.forEach(item => {
            cigaretteGrid.appendChild(this.createMenuDisplayItem(item));
        });
        cigaretteSection.appendChild(cigaretteGrid);

        menuGrid.appendChild(foodSection);
        menuGrid.appendChild(cigaretteSection);
    }

    createMenuDisplayItem(item) {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-display-item';
        menuItem.innerHTML = `
            <div class="item-header">
                <h4>${item.name}</h4>
                <span class="item-code">#${item.code}</span>
            </div>
            <div class="item-price">₹${item.price}</div>
            <div class="item-category">${item.category}</div>
        `;
        return menuItem;
    }

    // Placeholder methods for other pages
    initializeCustomersPage() {
        console.log('Initializing customers page');
        if (window.customerManager) {
            // Update customer statistics
            window.customerManager.updateCustomerStats();
            // Render customer list
            window.customerManager.renderCustomers();
            // Set up search functionality if not already done
            const customerSearch = document.getElementById('customerSearch');
            if (customerSearch && !customerSearch.hasListenerAttached) {
                customerSearch.addEventListener('input', (e) => {
                    window.customerManager.searchCustomers(e.target.value);
                });
                customerSearch.hasListenerAttached = true;
            }
        }
    }

    initializeBalancesPage() {
        console.log('Initializing balances page');
        if (window.balanceManager) {
            // Initialize the balance management system
            window.balanceManager.initializeBalanceSystem();
        } else {
            console.warn('Balance manager not available');
        }
    }

    initializePaymentsPage() {
        console.log('Initializing payments page');
        if (window.paymentSystem) {
            // Initialize the payment processing system
            window.paymentSystem.initializePaymentSystem();
            window.paymentSystem.updatePaymentSummary();
            window.paymentSystem.renderPaymentsList();
        } else {
            console.warn('Payment system not available');
        }
    }

    initializeSearchPage() {
        console.log('Initializing search page');
    }

    initializeRecentBillsPage() {
        console.log('Initializing recent bills page');
        if (window.recentBillsSystem) {
            // Initialize the recent bills system
            window.recentBillsSystem.initializeRecentBillsSystem();
            window.recentBillsSystem.updateBillsSummary();
            window.recentBillsSystem.filterBills(); // Initial render
        } else {
            console.warn('Recent Bills system not available');
        }
    }

    initializeReportsPage() {
        console.log('Initializing reports page');
    }

    initializeExportPage() {
        console.log('Initializing export page');
        if (window.exportDataSystem) {
            // Initialize the export data system
            window.exportDataSystem.initializeExportSystem();
        } else {
            console.warn('Export data system not available');
        }
    }

    initializeSettingsPage() {
        console.log('Initializing settings page');
        
        // Wait for settings manager to be available
        const tryInitializeSettings = () => {
            if (window.settingsManager) {
                // Initialize the settings system
                window.settingsManager.initializeSettingsSystem();
            } else {
                console.warn('Settings manager not available, creating new instance...');
                // Create new instance if not available
                window.settingsManager = new SettingsManager();
                setTimeout(() => {
                    window.settingsManager.initializeSettingsSystem();
                }, 100);
            }
        };
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', tryInitializeSettings);
        } else {
            tryInitializeSettings();
        }
    }

    // Admin Panel Initialization Methods
    initializeAdminProducts() {
        console.log('Initializing admin products page');
        // The admin panel JavaScript will handle the initialization
        if (window.adminPanel) {
            window.adminPanel.loadProducts();
        }
    }

    initializeAdminCategories() {
        console.log('Initializing admin categories page');
        // The admin panel JavaScript will handle the initialization
        if (window.adminPanel) {
            window.adminPanel.loadCategories();
        }
    }

    initializeAdminInventory() {
        console.log('Initializing admin inventory page');
        // The admin panel JavaScript will handle the initialization
        if (window.adminPanel) {
            window.adminPanel.loadInventoryStats();
        }
    }
    
    initializeOrderTracking() {
        console.log('Initializing order tracking page');
        if (window.orderTracker) {
            // Set today's date as default
            const dateFilter = document.getElementById('dateFilter');
            if (dateFilter) {
                dateFilter.value = new Date().toISOString().split('T')[0];
            }
            
            // Initialize the order tracking functionality
            if (typeof window.orderTracker.initializeOrderTracking === 'function') {
                window.orderTracker.initializeOrderTracking();
            }
        }
    }
    
    initializeDailyReports() {
        console.log('Initializing daily reports page');
        if (window.customerManager) {
            // Set today's date as default
            const reportDate = document.getElementById('reportDate');
            if (reportDate) {
                reportDate.value = new Date().toISOString().split('T')[0];
            }
            
            // Show initial welcome message
            const container = document.getElementById('dailyReportContainer');
            if (container && !container.querySelector('.daily-report')) {
                container.innerHTML = `
                    <div class="welcome-message">
                        <i class="fas fa-chart-bar"></i>
                        <h3>Daily Balance Reports</h3>
                        <p>Select a date above to generate a detailed balance report</p>
                        <button class="btn btn-primary" onclick="customerManager.renderDailyReport()">
                            Generate Today's Report
                        </button>
                    </div>
                `;
            }
        }
    }
    
    initializeAnalytics() {
        console.log('Initializing analytics page');
        if (window.analyticsDashboard) {
            // Initialize the analytics dashboard
            window.analyticsDashboard.initializeAnalyticsDashboard();
        } else {
            console.warn('Analytics dashboard not available');
        }
    }
    
    initializeSearch() {
        console.log('Initializing search page');
        if (window.advancedSearch) {
            // Initialize the advanced search system
            window.advancedSearch.initializeSearchSystem();
        } else {
            console.warn('Advanced search system not available');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('DOM loaded, initializing POS App...');
        window.app = new POSApp();
        console.log('POS App instance created successfully');
    } catch (error) {
        console.error('Failed to create POS App instance:', error);
        
        // Try to hide loading screen even if app fails
        const loadingScreen = document.getElementById('loadingScreen');
        const app = document.getElementById('app');
        
        if (loadingScreen && app) {
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                app.classList.remove('hidden');
                
                // Show error message
                const errorDiv = document.createElement('div');
                errorDiv.style.cssText = `
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: #fee2e2;
                    border: 1px solid #fecaca;
                    color: #dc2626;
                    padding: 20px;
                    border-radius: 8px;
                    z-index: 10000;
                    max-width: 500px;
                    text-align: center;
                    font-family: Inter, sans-serif;
                `;
                errorDiv.innerHTML = `
                    <h3>🚨 Application Error</h3>
                    <p>Failed to initialize the POS application.</p>
                    <p><strong>Error:</strong> ${error.message}</p>
                    <p><small>Check the browser console for more details.</small></p>
                    <button onclick="location.reload()" style="
                        background: #dc2626;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        border-radius: 4px;
                        cursor: pointer;
                        margin-top: 10px;
                        font-family: inherit;
                    ">Reload Application</button>
                `;
                document.body.appendChild(errorDiv);
            }, 1000);
        }
    }
});

// Global functions for HTML onclick handlers and inline scripts
function printThermalBill() {
    if (window.app) {
        if (window.app.currentOrder && window.app.currentOrder.length > 0) {
            window.app.showNotification('Printing bill...', 'info');
            // Thermal printing would be implemented here
            console.log('Printing order:', window.app.currentOrder);
        } else {
            window.app.showNotification('No items to print', 'warning');
        }
    }
}

function refreshDashboard() {
    if (window.app) {
        window.app.loadDashboardData();
        window.app.showNotification('Dashboard refreshed', 'success');
    }
}

// Functions for settings and system management
function showResetConfirmation() {
    const modal = document.getElementById('resetModal');
    const confirmInput = document.getElementById('resetConfirmText');
    const confirmBtn = document.getElementById('confirmResetBtn');
    
    if (modal) {
        // Reset the input and button state
        if (confirmInput) confirmInput.value = '';
        if (confirmBtn) {
            confirmBtn.disabled = true;
            confirmBtn.style.opacity = '0.5';
        }
        
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        
        // Focus on the input
        if (confirmInput) {
            setTimeout(() => confirmInput.focus(), 100);
        }
    }
}

function closeResetModal() {
    const modal = document.getElementById('resetModal');
    if (modal) {
        modal.style.display = 'none';
        const confirmInput = document.getElementById('resetConfirmText');
        if (confirmInput) {
            confirmInput.value = '';
        }
    }
}

function checkResetConfirmation() {
    const confirmInput = document.getElementById('resetConfirmText');
    const confirmBtn = document.getElementById('confirmResetBtn');
    
    if (confirmInput && confirmBtn) {
        if (confirmInput.value === 'RESET') {
            confirmBtn.disabled = false;
            confirmBtn.style.opacity = '1';
        } else {
            confirmBtn.disabled = true;
            confirmBtn.style.opacity = '0.5';
        }
    }
}

function confirmSystemReset() {
    const confirmInput = document.getElementById('resetConfirmText');
    if (confirmInput && confirmInput.value === 'RESET') {
        if (window.dataManager) {
            try {
                console.log('Starting system reset...');
                // Reset all data using data manager
                const success = window.dataManager.resetAllData();
                if (success) {
                    alert('System reset completed successfully! The page will reload.');
                    // Reload the page to reflect changes
                    setTimeout(() => {
                        location.reload();
                    }, 1000);
                } else {
                    alert('Failed to reset system data');
                }
            } catch (error) {
                console.error('Reset error:', error);
                alert('Error during reset: ' + error.message);
            }
        } else {
            // Fallback reset without data manager
            try {
                // Clear all localStorage items that start with vriddhi_pos_
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('vriddhi_pos_')) {
                        keysToRemove.push(key);
                    }
                }
                
                keysToRemove.forEach(key => {
                    localStorage.removeItem(key);
                });
                
                alert('System reset completed successfully! The page will reload.');
                setTimeout(() => {
                    location.reload();
                }, 1000);
            } catch (error) {
                console.error('Manual reset error:', error);
                alert('Error during manual reset: ' + error.message);
            }
        }
        closeResetModal();
    } else {
        alert('Please type "RESET" to confirm');
    }
}

// Global functions for HTML onclick handlers (fallback for HTML attributes)
function changeQuantity(delta) {
    if (window.app) {
        window.app.changeQuantity(delta);
    } else {
        const quantityInput = document.getElementById('itemQuantity');
        if (quantityInput) {
            const currentValue = parseInt(quantityInput.value) || 1;
            const newValue = Math.max(1, currentValue + delta);
            quantityInput.value = newValue;
        }
    }
}

function setQuantity(quantity) {
    if (window.app) {
        window.app.setQuantity(quantity);
    } else {
        const quantityInput = document.getElementById('itemQuantity');
        if (quantityInput) {
            quantityInput.value = Math.max(1, quantity);
        }
    }
}
