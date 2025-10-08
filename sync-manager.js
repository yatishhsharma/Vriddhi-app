/**
 * Sync Manager
 * Handles real-time synchronization between frontend and backend
 */

class SyncManager {
    constructor() {
        this.syncInterval = 5000; // 5 seconds
        this.offlineData = {};
        this.syncQueue = [];
        this.isOnline = navigator.onLine;
        this.lastSyncTime = null;
        this.syncInProgress = false;
        this.retryCount = 0;
        this.maxRetries = 5;
        this.autoSyncEnabled = true;
        this.syncStatus = 'idle';
        this.endpoints = {
            orders: '/api/orders',
            menu: '/api/menu',
            customers: '/api/customers',
            settings: '/api/settings',
            voice: '/api/voice/logs'
        };
        
        this.init();
        console.log('🔄 Sync Manager initialized');
    }
    
    init() {
        this.setupEventListeners();
        this.loadOfflineData();
        this.checkInitialConnection();
        
        // Set up sync status indicators in UI
        this.createSyncStatusIndicator();
        
        // Start periodic sync
        if (this.autoSyncEnabled) {
            this.startPeriodicSync();
        }
    }
    
    setupEventListeners() {
        // Network status event listeners
        window.addEventListener('online', this.handleOnline.bind(this));
        window.addEventListener('offline', this.handleOffline.bind(this));
        
        // Listen for app state changes (for mobile)
        if (typeof document.addEventListener === 'function') {
            document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        }
        
        // Storage events (for multi-tab sync)
        window.addEventListener('storage', this.handleStorageChange.bind(this));
    }
    
    handleOnline() {
        console.log('🌐 Connection restored. Starting sync...');
        this.isOnline = true;
        this.updateSyncStatus('online');
        this.syncOfflineData();
    }
    
    handleOffline() {
        console.log('🔌 Connection lost. Switching to offline mode...');
        this.isOnline = false;
        this.updateSyncStatus('offline');
        this.pausePeriodicSync();
        
        // Show offline notification to user
        if (window.posApp) {
            window.posApp.showNotification(
                'You are now working offline. Changes will sync when connection is restored.',
                'warning',
                5000
            );
        }
    }
    
    handleVisibilityChange() {
        if (document.visibilityState === 'visible') {
            console.log('🔄 App visible, checking for sync needs...');
            this.checkSyncNeeded();
        } else {
            // App hidden, make sure all data is saved locally
            this.saveOfflineData();
        }
    }
    
    handleStorageChange(event) {
        // Handle changes from other tabs
        if (event.key === 'pos_sync_timestamp' && event.newValue) {
            console.log('🔄 Sync performed in another tab, refreshing data...');
            this.refreshLocalData();
        }
    }
    
    checkInitialConnection() {
        if (!this.isOnline) {
            console.log('🔌 Starting in offline mode');
            this.updateSyncStatus('offline');
            
            // Show offline notification to user
            if (window.posApp) {
                window.posApp.showNotification(
                    'Starting in offline mode. Make sure you have a working internet connection.',
                    'warning',
                    5000
                );
            }
        } else {
            this.updateSyncStatus('online');
            // Initial sync with server
            setTimeout(() => {
                this.fullSync();
            }, 2000);
        }
    }
    
    startPeriodicSync() {
        if (this.syncIntervalId) {
            clearInterval(this.syncIntervalId);
        }
        
        this.syncIntervalId = setInterval(() => {
            if (this.isOnline && !this.syncInProgress) {
                this.incrementalSync();
            }
        }, this.syncInterval);
        
        console.log(`🔄 Periodic sync started (every ${this.syncInterval/1000}s)`);
    }
    
    pausePeriodicSync() {
        if (this.syncIntervalId) {
            clearInterval(this.syncIntervalId);
            this.syncIntervalId = null;
            console.log('⏸️ Periodic sync paused');
        }
    }
    
    async fullSync() {
        if (this.syncInProgress || !this.isOnline) return;
        
        console.log('🔄 Starting full sync...');
        this.syncInProgress = true;
        this.updateSyncStatus('syncing');
        
        try {
            // Fetch all data from server
            await Promise.all([
                this.fetchMenuData(),
                this.fetchCustomerData(),
                this.fetchSettingsData()
            ]);
            
            // Push all pending local changes
            await this.syncOfflineData();
            
            this.lastSyncTime = Date.now();
            localStorage.setItem('pos_sync_timestamp', this.lastSyncTime.toString());
            this.retryCount = 0;
            
            console.log('✅ Full sync completed successfully');
            this.updateSyncStatus('success');
            
            // Fire sync completed event
            this.dispatchSyncEvent('sync_completed', { type: 'full' });
            
        } catch (error) {
            console.error('❌ Full sync failed:', error);
            this.updateSyncStatus('error');
            this.handleSyncError(error);
        } finally {
            this.syncInProgress = false;
            // Return to idle status after a delay
            setTimeout(() => {
                if (this.syncStatus !== 'error') {
                    this.updateSyncStatus('idle');
                }
            }, 2000);
        }
    }
    
    async incrementalSync() {
        if (this.syncInProgress || !this.isOnline) return;
        
        console.log('🔄 Starting incremental sync...');
        this.syncInProgress = true;
        this.updateSyncStatus('syncing');
        
        try {
            // Push any pending changes to server
            await this.processSyncQueue();
            
            // Get updated data since last sync
            if (this.lastSyncTime) {
                await this.fetchIncrementalUpdates(this.lastSyncTime);
            } else {
                // If no last sync time, do a full sync
                await this.fullSync();
                return;
            }
            
            this.lastSyncTime = Date.now();
            localStorage.setItem('pos_sync_timestamp', this.lastSyncTime.toString());
            this.retryCount = 0;
            
            console.log('✅ Incremental sync completed');
            this.updateSyncStatus('success');
            
            // Fire sync completed event
            this.dispatchSyncEvent('sync_completed', { type: 'incremental' });
            
        } catch (error) {
            console.error('❌ Incremental sync failed:', error);
            this.updateSyncStatus('error');
            this.handleSyncError(error);
        } finally {
            this.syncInProgress = false;
            // Return to idle status after a delay
            setTimeout(() => {
                if (this.syncStatus !== 'error') {
                    this.updateSyncStatus('idle');
                }
            }, 2000);
        }
    }
    
    async fetchIncrementalUpdates(since) {
        const timestamp = new Date(since).toISOString();
        console.log(`🔄 Fetching updates since ${timestamp}...`);
        
        try {
            // Fetch updated menu items
            const menuResponse = await fetch(`${this.endpoints.menu}?updated_since=${timestamp}`);
            if (menuResponse.ok) {
                const menuData = await menuResponse.json();
                if (menuData.items && menuData.items.length > 0) {
                    this.updateLocalMenu(menuData.items);
                    console.log(`📋 Updated ${menuData.items.length} menu items`);
                }
            }
            
            // Fetch updated customers
            const customersResponse = await fetch(`${this.endpoints.customers}?updated_since=${timestamp}`);
            if (customersResponse.ok) {
                const customersData = await customersResponse.json();
                if (customersData.customers && customersData.customers.length > 0) {
                    this.updateLocalCustomers(customersData.customers);
                    console.log(`👥 Updated ${customersData.customers.length} customers`);
                }
            }
            
            // Fetch updated settings
            const settingsResponse = await fetch(`${this.endpoints.settings}?updated_since=${timestamp}`);
            if (settingsResponse.ok) {
                const settingsData = await settingsResponse.json();
                if (settingsData.settings) {
                    this.updateLocalSettings(settingsData.settings);
                    console.log('⚙️ Updated settings');
                }
            }
            
            return true;
        } catch (error) {
            console.error('❌ Error fetching incremental updates:', error);
            throw error;
        }
    }
    
    async fetchMenuData() {
        try {
            const response = await fetch(this.endpoints.menu);
            if (!response.ok) throw new Error(`Menu fetch failed: ${response.status}`);
            
            const data = await response.json();
            if (data.items) {
                // Update local menu data
                localStorage.setItem('pos_menu_data', JSON.stringify(data.items));
                console.log(`📋 Fetched ${data.items.length} menu items`);
                
                // Update global MENU object if it exists
                if (window.MENU) {
                    window.MENU = this.convertMenuArrayToObject(data.items);
                    // Refresh menu display if function exists
                    if (window.tapAndAdd) {
                        window.tapAndAdd.updateMenuDisplay();
                    }
                }
                
                return data.items;
            }
        } catch (error) {
            console.error('❌ Error fetching menu data:', error);
            throw error;
        }
    }
    
    async fetchCustomerData() {
        try {
            const response = await fetch(this.endpoints.customers);
            if (!response.ok) throw new Error(`Customers fetch failed: ${response.status}`);
            
            const data = await response.json();
            if (data.customers) {
                // Update local customer data
                localStorage.setItem('pos_customer_data', JSON.stringify(data.customers));
                console.log(`👥 Fetched ${data.customers.length} customers`);
                
                // Update global CUSTOMERS object if it exists
                if (window.CUSTOMERS) {
                    window.CUSTOMERS = data.customers;
                }
                
                return data.customers;
            }
        } catch (error) {
            console.error('❌ Error fetching customer data:', error);
            throw error;
        }
    }
    
    async fetchSettingsData() {
        try {
            const response = await fetch(this.endpoints.settings);
            if (!response.ok) throw new Error(`Settings fetch failed: ${response.status}`);
            
            const data = await response.json();
            if (data.settings) {
                // Update local settings data
                localStorage.setItem('pos_settings', JSON.stringify(data.settings));
                console.log('⚙️ Fetched settings');
                
                // Update global settings if needed
                this.applySettings(data.settings);
                
                return data.settings;
            }
        } catch (error) {
            console.error('❌ Error fetching settings data:', error);
            throw error;
        }
    }
    
    convertMenuArrayToObject(menuArray) {
        const menuObject = {};
        menuArray.forEach(item => {
            menuObject[item.id] = {
                name: item.name,
                price: item.price,
                category: item.category,
                description: item.description
            };
        });
        return menuObject;
    }
    
    applySettings(settings) {
        // Apply settings to the app
        if (settings.voice_recognition) {
            if (window.enhancedVoiceRecognition) {
                window.enhancedVoiceRecognition.confidenceThreshold = 
                    settings.voice_recognition.confidence_threshold || 0.7;
            }
        }
        
        // Apply other settings as needed
        if (settings.sync) {
            this.syncInterval = settings.sync.interval || 5000;
            this.maxRetries = settings.sync.max_retries || 5;
            this.autoSyncEnabled = settings.sync.auto_sync_enabled !== false;
            
            // Restart sync with new interval if needed
            if (this.autoSyncEnabled) {
                this.startPeriodicSync();
            } else {
                this.pausePeriodicSync();
            }
        }
    }
    
    loadOfflineData() {
        // Load all stored offline data
        try {
            // Load orders
            const offlineOrders = localStorage.getItem('pos_offline_orders');
            if (offlineOrders) {
                this.offlineData.orders = JSON.parse(offlineOrders);
            } else {
                this.offlineData.orders = [];
            }
            
            // Load voice logs
            const offlineVoiceLogs = localStorage.getItem('pos_offline_voice_logs');
            if (offlineVoiceLogs) {
                this.offlineData.voiceLogs = JSON.parse(offlineVoiceLogs);
            } else {
                this.offlineData.voiceLogs = [];
            }
            
            // Load sync queue
            const syncQueue = localStorage.getItem('pos_sync_queue');
            if (syncQueue) {
                this.syncQueue = JSON.parse(syncQueue);
            }
            
            console.log(`📦 Loaded offline data: ${this.offlineData.orders.length} orders, ${this.offlineData.voiceLogs.length} voice logs`);
            
        } catch (error) {
            console.error('❌ Error loading offline data:', error);
            // Initialize with empty data
            this.offlineData = {
                orders: [],
                voiceLogs: []
            };
            this.syncQueue = [];
        }
    }
    
    saveOfflineData() {
        // Save all offline data to localStorage
        try {
            localStorage.setItem('pos_offline_orders', JSON.stringify(this.offlineData.orders));
            localStorage.setItem('pos_offline_voice_logs', JSON.stringify(this.offlineData.voiceLogs));
            localStorage.setItem('pos_sync_queue', JSON.stringify(this.syncQueue));
        } catch (error) {
            console.error('❌ Error saving offline data:', error);
            
            // Handle storage full errors
            if (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                this.handleStorageFullError();
            }
        }
    }
    
    handleStorageFullError() {
        // Clean up old data to make space
        try {
            // Remove old voice logs (keep only last 100)
            if (this.offlineData.voiceLogs && this.offlineData.voiceLogs.length > 100) {
                this.offlineData.voiceLogs = this.offlineData.voiceLogs.slice(-100);
                localStorage.setItem('pos_offline_voice_logs', JSON.stringify(this.offlineData.voiceLogs));
            }
            
            // Show warning to user
            if (window.posApp) {
                window.posApp.showNotification(
                    'Storage space is limited. Some old data has been removed.',
                    'warning',
                    5000
                );
            }
        } catch (error) {
            console.error('❌ Failed to clean up storage:', error);
        }
    }
    
    async syncOfflineData() {
        if (!this.isOnline) return;
        
        console.log('🔄 Syncing offline data...');
        this.updateSyncStatus('syncing');
        
        try {
            // Process orders
            if (this.offlineData.orders && this.offlineData.orders.length > 0) {
                console.log(`📤 Syncing ${this.offlineData.orders.length} offline orders...`);
                
                for (const order of this.offlineData.orders) {
                    try {
                        const response = await fetch(this.endpoints.orders, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(order)
                        });
                        
                        if (response.ok) {
                            // Remove from offline data
                            this.offlineData.orders = this.offlineData.orders.filter(o => 
                                o.order_id !== order.order_id
                            );
                        } else {
                            // Keep in queue for next sync
                            console.warn(`⚠️ Failed to sync order ${order.order_id}: ${response.status}`);
                        }
                    } catch (error) {
                        console.error(`❌ Error syncing order ${order.order_id}:`, error);
                    }
                }
            }
            
            // Process voice logs
            if (this.offlineData.voiceLogs && this.offlineData.voiceLogs.length > 0) {
                console.log(`📤 Syncing ${this.offlineData.voiceLogs.length} voice logs...`);
                
                // Batch send voice logs for efficiency
                try {
                    const response = await fetch(this.endpoints.voice, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            logs: this.offlineData.voiceLogs
                        })
                    });
                    
                    if (response.ok) {
                        // Clear voice logs after successful sync
                        this.offlineData.voiceLogs = [];
                    }
                } catch (error) {
                    console.error('❌ Error syncing voice logs:', error);
                }
            }
            
            // Process remaining sync queue
            await this.processSyncQueue();
            
            // Save updated offline data
            this.saveOfflineData();
            
            console.log('✅ Offline data sync completed');
            this.updateSyncStatus('success');
            
            // Return success status
            return {
                success: true,
                remaining: {
                    orders: this.offlineData.orders.length,
                    voiceLogs: this.offlineData.voiceLogs.length,
                    syncQueue: this.syncQueue.length
                }
            };
            
        } catch (error) {
            console.error('❌ Error during offline data sync:', error);
            this.updateSyncStatus('error');
            throw error;
        }
    }
    
    async processSyncQueue() {
        if (this.syncQueue.length === 0) return;
        
        console.log(`🔄 Processing sync queue (${this.syncQueue.length} items)...`);
        
        const remainingQueue = [];
        
        for (const item of this.syncQueue) {
            try {
                const response = await fetch(item.url, {
                    method: item.method,
                    headers: {
                        'Content-Type': 'application/json',
                        ...item.headers
                    },
                    body: item.body ? JSON.stringify(item.body) : undefined
                });
                
                if (!response.ok) {
                    console.warn(`⚠️ Sync queue item failed: ${response.status} ${response.statusText}`);
                    // Keep in queue for retry
                    remainingQueue.push(item);
                }
            } catch (error) {
                console.error('❌ Error processing sync queue item:', error);
                // Keep in queue for retry
                remainingQueue.push(item);
            }
        }
        
        // Update queue with remaining items
        this.syncQueue = remainingQueue;
        this.saveOfflineData();
        
        console.log(`🔄 Sync queue processed: ${this.syncQueue.length} items remaining`);
    }
    
    refreshLocalData() {
        // Refresh data without a full server sync
        // Useful for multi-tab environments
        try {
            // Reload menu if available in localStorage
            const menuData = localStorage.getItem('pos_menu_data');
            if (menuData && window.MENU) {
                window.MENU = this.convertMenuArrayToObject(JSON.parse(menuData));
                // Refresh menu display if function exists
                if (window.tapAndAdd) {
                    window.tapAndAdd.updateMenuDisplay();
                }
            }
            
            // Reload customers if available
            const customerData = localStorage.getItem('pos_customer_data');
            if (customerData && window.CUSTOMERS) {
                window.CUSTOMERS = JSON.parse(customerData);
            }
            
            // Reload settings if available
            const settingsData = localStorage.getItem('pos_settings');
            if (settingsData) {
                this.applySettings(JSON.parse(settingsData));
            }
            
            console.log('🔄 Local data refreshed');
        } catch (error) {
            console.error('❌ Error refreshing local data:', error);
        }
    }
    
    updateLocalMenu(menuItems) {
        try {
            // Update stored menu data
            const existingMenuData = localStorage.getItem('pos_menu_data');
            let menuData = existingMenuData ? JSON.parse(existingMenuData) : [];
            
            // Update or add new items
            menuItems.forEach(newItem => {
                const index = menuData.findIndex(item => item.id === newItem.id);
                if (index >= 0) {
                    menuData[index] = newItem;
                } else {
                    menuData.push(newItem);
                }
            });
            
            // Save updated menu
            localStorage.setItem('pos_menu_data', JSON.stringify(menuData));
            
            // Update global MENU object if it exists
            if (window.MENU) {
                window.MENU = this.convertMenuArrayToObject(menuData);
                // Refresh menu display if function exists
                if (window.tapAndAdd) {
                    window.tapAndAdd.updateMenuDisplay();
                }
            }
        } catch (error) {
            console.error('❌ Error updating local menu:', error);
        }
    }
    
    updateLocalCustomers(customers) {
        try {
            // Update stored customer data
            const existingCustomerData = localStorage.getItem('pos_customer_data');
            let customerData = existingCustomerData ? JSON.parse(existingCustomerData) : [];
            
            // Update or add new customers
            customers.forEach(newCustomer => {
                const index = customerData.findIndex(customer => customer.id === newCustomer.id);
                if (index >= 0) {
                    customerData[index] = newCustomer;
                } else {
                    customerData.push(newCustomer);
                }
            });
            
            // Save updated customers
            localStorage.setItem('pos_customer_data', JSON.stringify(customerData));
            
            // Update global CUSTOMERS object if it exists
            if (window.CUSTOMERS) {
                window.CUSTOMERS = customerData;
            }
        } catch (error) {
            console.error('❌ Error updating local customers:', error);
        }
    }
    
    updateLocalSettings(settings) {
        try {
            // Update stored settings
            localStorage.setItem('pos_settings', JSON.stringify(settings));
            
            // Apply settings
            this.applySettings(settings);
        } catch (error) {
            console.error('❌ Error updating local settings:', error);
        }
    }
    
    // Queue an order for sync later (offline operation)
    queueOrder(order) {
        console.log(`📝 Queueing order for sync: ${order.order_id}`);
        
        // Add to offline orders
        this.offlineData.orders.push(order);
        
        // Save immediately
        this.saveOfflineData();
        
        // Try to sync if online
        if (this.isOnline && !this.syncInProgress) {
            setTimeout(() => {
                this.syncOfflineData();
            }, 1000);
        }
        
        return {
            success: true,
            offline: !this.isOnline,
            order_id: order.order_id
        };
    }
    
    // Queue voice log for sync later
    queueVoiceLog(log) {
        // Add to offline voice logs
        this.offlineData.voiceLogs.push({
            ...log,
            timestamp: log.timestamp || new Date().toISOString()
        });
        
        // Save offline data
        this.saveOfflineData();
        
        // Don't immediately sync voice logs to save bandwidth
        // They'll be synced during the next regular sync
        
        return {
            success: true,
            offline: !this.isOnline
        };
    }
    
    // Queue any API request for sync later
    queueRequest(url, method, body, headers = {}) {
        console.log(`📝 Queueing ${method} request to ${url} for sync`);
        
        // Add to sync queue
        this.syncQueue.push({
            url,
            method,
            body,
            headers,
            timestamp: Date.now()
        });
        
        // Save sync queue
        this.saveOfflineData();
        
        // Try to sync if online
        if (this.isOnline && !this.syncInProgress) {
            setTimeout(() => {
                this.processSyncQueue();
            }, 1000);
        }
        
        return {
            success: true,
            offline: !this.isOnline,
            queued: true
        };
    }
    
    checkSyncNeeded() {
        // Check if sync is needed
        const hasOfflineOrders = this.offlineData.orders && this.offlineData.orders.length > 0;
        const hasOfflineVoiceLogs = this.offlineData.voiceLogs && this.offlineData.voiceLogs.length > 0;
        const hasSyncQueue = this.syncQueue && this.syncQueue.length > 0;
        
        if ((hasOfflineOrders || hasOfflineVoiceLogs || hasSyncQueue) && this.isOnline && !this.syncInProgress) {
            console.log('🔄 Sync needed, starting...');
            this.syncOfflineData();
            return true;
        }
        
        return false;
    }
    
    handleSyncError(error) {
        console.error('❌ Sync error:', error);
        
        this.retryCount++;
        
        if (this.retryCount <= this.maxRetries) {
            // Exponential backoff for retries
            const retryDelay = Math.min(1000 * Math.pow(2, this.retryCount), 30000);
            
            console.log(`🔄 Will retry sync in ${retryDelay/1000} seconds (retry ${this.retryCount}/${this.maxRetries})`);
            
            setTimeout(() => {
                if (this.isOnline) {
                    this.incrementalSync();
                }
            }, retryDelay);
        } else {
            console.error(`❌ Sync failed after ${this.maxRetries} retries`);
            
            // Show error notification to user
            if (window.posApp) {
                window.posApp.showNotification(
                    'Unable to synchronize with server. Please check your connection and try again later.',
                    'error',
                    8000
                );
            }
            
            // Reset retry count after a longer period
            setTimeout(() => {
                this.retryCount = 0;
            }, 60000);
        }
    }
    
    dispatchSyncEvent(eventName, detail) {
        try {
            const event = new CustomEvent(eventName, { 
                detail,
                bubbles: true,
                cancelable: true
            });
            window.dispatchEvent(event);
        } catch (error) {
            console.error('❌ Error dispatching sync event:', error);
        }
    }
    
    createSyncStatusIndicator() {
        // Create sync status indicator in UI
        const syncIndicator = document.createElement('div');
        syncIndicator.id = 'sync-status-indicator';
        syncIndicator.className = 'sync-status-indicator';
        syncIndicator.innerHTML = `
            <div class="sync-icon">
                <i class="fas fa-sync-alt"></i>
            </div>
            <div class="sync-tooltip">
                <div class="sync-status">Ready</div>
                <div class="sync-details">Last sync: Never</div>
            </div>
        `;
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .sync-status-indicator {
                position: fixed;
                bottom: 20px;
                left: 20px;
                background: rgba(255, 255, 255, 0.9);
                border-radius: 50%;
                width: 36px;
                height: 36px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
                cursor: pointer;
                z-index: 999;
                transition: all 0.3s ease;
                font-size: 16px;
            }
            
            .sync-status-indicator:hover {
                transform: scale(1.1);
            }
            
            .sync-status-indicator .sync-icon {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 100%;
                color: var(--primary-color);
            }
            
            .sync-status-indicator.syncing .sync-icon i {
                animation: spin 1.2s linear infinite;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            .sync-status-indicator.online .sync-icon {
                color: var(--success-color);
            }
            
            .sync-status-indicator.offline .sync-icon {
                color: var(--warning-color);
            }
            
            .sync-status-indicator.error .sync-icon {
                color: var(--danger-color);
            }
            
            .sync-tooltip {
                position: absolute;
                left: 46px;
                background: white;
                padding: 8px 12px;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
                width: 180px;
                opacity: 0;
                pointer-events: none;
                transition: all 0.3s ease;
                transform: translateX(-10px);
            }
            
            .sync-status-indicator:hover .sync-tooltip {
                opacity: 1;
                transform: translateX(0);
            }
            
            .sync-status {
                font-weight: 600;
                margin-bottom: 4px;
            }
            
            .sync-details {
                font-size: 12px;
                color: var(--text-secondary);
            }
            
            @media (max-width: 768px) {
                .sync-status-indicator {
                    bottom: 10px;
                    left: 10px;
                    width: 32px;
                    height: 32px;
                    font-size: 14px;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(syncIndicator);
        
        // Add click handler for manual sync
        syncIndicator.addEventListener('click', () => {
            if (!this.syncInProgress) {
                this.fullSync();
            }
        });
    }
    
    updateSyncStatus(status) {
        const indicator = document.getElementById('sync-status-indicator');
        if (!indicator) return;
        
        // Update indicator appearance
        indicator.className = 'sync-status-indicator ' + status;
        
        // Update text content
        const statusElement = indicator.querySelector('.sync-status');
        const detailsElement = indicator.querySelector('.sync-details');
        
        if (statusElement && detailsElement) {
            let statusText = 'Ready';
            let iconClass = 'fa-sync-alt';
            
            switch (status) {
                case 'online':
                    statusText = 'Online';
                    iconClass = 'fa-check-circle';
                    break;
                case 'offline':
                    statusText = 'Offline';
                    iconClass = 'fa-exclamation-triangle';
                    break;
                case 'syncing':
                    statusText = 'Syncing...';
                    iconClass = 'fa-sync-alt';
                    break;
                case 'success':
                    statusText = 'Sync Complete';
                    iconClass = 'fa-check-circle';
                    break;
                case 'error':
                    statusText = 'Sync Failed';
                    iconClass = 'fa-exclamation-circle';
                    break;
            }
            
            statusElement.textContent = statusText;
            
            // Update icon
            const iconElement = indicator.querySelector('.sync-icon i');
            if (iconElement) {
                iconElement.className = `fas ${iconClass}`;
            }
            
            // Update last sync time
            if (status === 'success' || status === 'online') {
                const lastSyncDate = this.lastSyncTime ? new Date(this.lastSyncTime) : null;
                const timeString = lastSyncDate ? 
                    lastSyncDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 
                    'Never';
                
                detailsElement.textContent = `Last sync: ${timeString}`;
            } else if (status === 'offline') {
                detailsElement.textContent = 'Working offline';
            } else if (status === 'error') {
                detailsElement.textContent = `Retry ${this.retryCount}/${this.maxRetries}`;
            }
        }
        
        this.syncStatus = status;
    }
    
    // API methods for external usage
    async manualSync() {
        if (this.syncInProgress) {
            console.log('🔄 Sync already in progress');
            return {
                success: false,
                message: 'Sync already in progress'
            };
        }
        
        try {
            return await this.fullSync();
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    getSyncStatus() {
        return {
            status: this.syncStatus,
            lastSync: this.lastSyncTime ? new Date(this.lastSyncTime) : null,
            isOnline: this.isOnline,
            pendingItems: {
                orders: this.offlineData.orders ? this.offlineData.orders.length : 0,
                voiceLogs: this.offlineData.voiceLogs ? this.offlineData.voiceLogs.length : 0,
                syncQueue: this.syncQueue ? this.syncQueue.length : 0
            }
        };
    }
    
    async makeRequest(url, method, body, offlineSupport = true) {
        // Wrapper for fetch with offline support
        if (!this.isOnline && offlineSupport) {
            return this.queueRequest(url, method, body);
        }
        
        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body ? JSON.stringify(body) : undefined
            });
            
            if (!response.ok) {
                // Handle server errors
                console.error(`Request failed: ${response.status} ${response.statusText}`);
                
                // Queue for retry if supported
                if (offlineSupport) {
                    return this.queueRequest(url, method, body);
                }
                
                throw new Error(`Request failed: ${response.status} ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Request error:', error);
            
            // Queue for retry if offline support is enabled
            if (offlineSupport) {
                return this.queueRequest(url, method, body);
            }
            
            throw error;
        }
    }
}

// Initialize Sync Manager
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.syncManager = new SyncManager();
        console.log('🔄 Sync Manager ready');
    }, 2000);
});

// Export for use in other modules
window.SyncManager = SyncManager;