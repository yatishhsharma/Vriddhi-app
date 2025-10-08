// System Management Functions for Vriddhi POS
// Handles dashboard refresh, system reset, and auto-balance reset

// ===== DASHBOARD REFRESH FUNCTIONALITY =====

let dashboardRefreshInterval;

/**
 * Refresh dashboard data
 */
async function refreshDashboard() {
    const refreshBtn = document.getElementById('dashboardRefresh');
    const refreshIcon = refreshBtn.querySelector('i');
    
    try {
        // Show loading state
        refreshIcon.classList.add('fa-spin');
        refreshBtn.disabled = true;
        
        // Fetch latest dashboard stats
        const response = await fetch('/api/stats/dashboard');
        if (!response.ok) throw new Error('Failed to fetch dashboard stats');
        
        const data = await response.json();
        
        if (data.success) {
            // Update stats cards
            document.getElementById('todaySales').textContent = `₹${data.data.today_sales.toFixed(2)}`;
            document.getElementById('todayOrders').textContent = data.data.today_orders;
            document.getElementById('pendingAmount').textContent = `₹${data.data.pending_amount.toFixed(2)}`;
            document.getElementById('totalCustomers').textContent = data.data.total_customers;
            
            // Update recent activity
            updateRecentActivity(data.data.recent_orders);
            
            // Update timestamp
            const now = new Date();
            const timeString = now.toLocaleTimeString();
            const activityTime = document.getElementById('initTime');
            if (activityTime) {
                activityTime.textContent = `Last updated: ${timeString}`;
            }
            
            // Show success message
            showNotification('Dashboard refreshed successfully!', 'success');
        } else {
            throw new Error(data.error || 'Failed to refresh dashboard');
        }
        
    } catch (error) {
        console.error('Dashboard refresh failed:', error);
        showNotification('Failed to refresh dashboard: ' + error.message, 'error');
    } finally {
        // Remove loading state
        refreshIcon.classList.remove('fa-spin');
        refreshBtn.disabled = false;
    }
}

/**
 * Update recent activity section
 */
function updateRecentActivity(recentOrders) {
    const activityList = document.getElementById('recentActivity');
    if (!activityList || !recentOrders) return;
    
    // Clear existing activity (keep first item - system initialized)
    const systemInitItem = activityList.querySelector('.activity-item:first-child');
    activityList.innerHTML = '';
    if (systemInitItem) activityList.appendChild(systemInitItem);
    
    // Add recent orders
    recentOrders.slice(0, 5).forEach(order => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        const statusIcon = order.payment_status === 'Paid' ? 'fa-check-circle' : 'fa-clock';
        const statusColor = order.payment_status === 'Paid' ? '#10b981' : '#f59e0b';
        
        activityItem.innerHTML = `
            <div class="activity-icon" style="background-color: ${statusColor}20; color: ${statusColor}">
                <i class="fas ${statusIcon}"></i>
            </div>
            <div class="activity-content">
                <p><strong>${order.customer_name}</strong> - ₹${order.total_amount}</p>
                <span class="activity-time">${formatActivityTime(order.created_at)} - ${order.payment_status}</span>
            </div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

/**
 * Format activity time for display
 */
function formatActivityTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    return date.toLocaleDateString();
}

/**
 * Start auto-refresh for dashboard
 */
function startDashboardAutoRefresh(intervalMinutes = 5) {
    if (dashboardRefreshInterval) {
        clearInterval(dashboardRefreshInterval);
    }
    
    dashboardRefreshInterval = setInterval(() => {
        refreshDashboard();
    }, intervalMinutes * 60 * 1000);
    
    console.log(`Dashboard auto-refresh started (every ${intervalMinutes} minutes)`);
}

/**
 * Stop auto-refresh for dashboard
 */
function stopDashboardAutoRefresh() {
    if (dashboardRefreshInterval) {
        clearInterval(dashboardRefreshInterval);
        dashboardRefreshInterval = null;
        console.log('Dashboard auto-refresh stopped');
    }
}

// ===== SYSTEM RESET FUNCTIONALITY =====

/**
 * Show reset confirmation modal
 */
function showResetConfirmation() {
    const modal = document.getElementById('resetModal');
    const confirmText = document.getElementById('resetConfirmText');
    const confirmBtn = document.getElementById('confirmResetBtn');
    
    if (modal) {
        modal.style.display = 'flex';
        confirmText.value = '';
        confirmBtn.disabled = true;
        
        // Enable confirm button only when "RESET" is typed
        confirmText.oninput = function() {
            confirmBtn.disabled = this.value.toUpperCase() !== 'RESET';
        };
    }
}

/**
 * Close reset modal
 */
function closeResetModal() {
    const modal = document.getElementById('resetModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Confirm system reset
 */
async function confirmSystemReset() {
    const confirmText = document.getElementById('resetConfirmText').value.toUpperCase();
    const confirmBtn = document.getElementById('confirmResetBtn');
    
    if (confirmText !== 'RESET') {
        showNotification('Please type RESET to confirm', 'error');
        return;
    }
    
    try {
        // Show loading state
        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Resetting...';
        confirmBtn.disabled = true;
        
        // Since we're using localStorage, perform local reset
        performLocalSystemReset();
        
        showNotification('System data reset completed successfully!', 'success');
        closeResetModal();
        
        // Refresh the page to show clean state
        setTimeout(() => {
            window.location.reload();
        }, 1000);
            
            // Refresh dashboard after reset
            setTimeout(() => {
                refreshDashboard();
            }, 1000);
            
            // Show reset summary
            showResetSummary(data.reset_tables);
            
        } else {
            throw new Error(data.error || 'Reset failed');
        }
        
    } catch (error) {
        console.error('System reset failed:', error);
        showNotification('System reset failed: ' + error.message, 'error');
    } finally {
        // Reset button state
        confirmBtn.innerHTML = '<i class="fas fa-trash-alt"></i> Reset System';
        confirmBtn.disabled = false;
    }
}

/**
 * Perform local system reset (localStorage)
 */
function performLocalSystemReset() {
    const keysToReset = [
        'pos_customers',
        'pos_orders', 
        'pos_bills',
        'pos_daily_reports',
        'pos_pending_balances',
        'pos_transactions',
        'pos_analytics_cache',
        'pos_recent_activity'
    ];
    
    let resetCount = 0;
    keysToReset.forEach(key => {
        if (localStorage.getItem(key)) {
            localStorage.removeItem(key);
            resetCount++;
        }
    });
    
    console.log(`Local system reset completed. Cleared ${resetCount} data stores.`);
    return resetCount;
}

/**
 * Show reset summary
 */
function showResetSummary(resetTables) {
    const summary = resetTables.map(table => `✅ ${table.replace('_', ' ')}`).join('\n');
    
    // You could create a custom modal or use browser alert
    alert(`System Reset Complete!\n\nReset Tables:\n${summary}\n\nThe system is now ready for fresh data.`);
}

// ===== AUTO BALANCE RESET FUNCTIONALITY =====

let autoBalanceResetInterval;

/**
 * Start automatic balance reset monitoring
 */
function startAutoBalanceReset() {
    // Check for balances to reset every hour
    autoBalanceResetInterval = setInterval(async () => {
        try {
            await performAutoBalanceReset();
        } catch (error) {
            console.error('Auto balance reset check failed:', error);
        }
    }, 60 * 60 * 1000); // Every hour
    
    console.log('Auto balance reset monitoring started');
}

/**
 * Perform automatic balance reset
 */
async function performAutoBalanceReset() {
    try {
        const response = await fetch('/api/system/auto-balance-reset', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success && data.reset_count > 0) {
            console.log(`Auto balance reset: ${data.reset_count} customers, ₹${data.total_amount_reset} total`);
            
            // Show notification for significant resets
            if (data.total_amount_reset > 100) {
                showNotification(
                    `Auto Balance Reset: ₹${data.total_amount_reset} cleared for ${data.reset_count} customers`,
                    'info'
                );
            }
            
            // Refresh dashboard to show updated balances
            refreshDashboard();
        }
        
    } catch (error) {
        console.error('Auto balance reset failed:', error);
    }
}

/**
 * Manual trigger for balance reset (for testing)
 */
async function manualBalanceReset() {
    try {
        const response = await fetch('/api/system/auto-balance-reset', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.reset_count > 0) {
                showNotification(
                    `Manual Balance Reset: ₹${data.total_amount_reset} cleared for ${data.reset_count} customers`,
                    'success'
                );
                refreshDashboard();
            } else {
                showNotification('No balances older than 24 hours to reset', 'info');
            }
        } else {
            throw new Error(data.error);
        }
        
    } catch (error) {
        console.error('Manual balance reset failed:', error);
        showNotification('Manual balance reset failed: ' + error.message, 'error');
    }
}

/**
 * Get auto reset schedule info
 */
async function getAutoResetSchedule() {
    try {
        const response = await fetch('/api/system/schedule-auto-reset', {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (data.success) {
            return data;
        } else {
            throw new Error(data.error);
        }
        
    } catch (error) {
        console.error('Failed to get auto reset schedule:', error);
        return null;
    }
}

// ===== UTILITY FUNCTIONS =====

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to DOM
    let notificationContainer = document.getElementById('notificationContainer');
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.id = 'notificationContainer';
        notificationContainer.className = 'notification-container';
        document.body.appendChild(notificationContainer);
    }
    
    notificationContainer.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

/**
 * Get icon for notification type
 */
function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// ===== INITIALIZATION =====

// Initialize system management when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Start auto-refresh for dashboard if on dashboard page
    if (document.getElementById('page-dashboard') && document.getElementById('page-dashboard').classList.contains('active')) {
        startDashboardAutoRefresh(2); // Refresh every 2 minutes
    }
    
    // Start auto balance reset monitoring
    startAutoBalanceReset();
    
    // Handle page changes to manage auto-refresh
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-page="dashboard"]')) {
            startDashboardAutoRefresh(2);
        } else {
            stopDashboardAutoRefresh();
        }
    });
});

// Export functions for global access
window.refreshDashboard = refreshDashboard;
window.showResetConfirmation = showResetConfirmation;
window.closeResetModal = closeResetModal;
window.confirmSystemReset = confirmSystemReset;
window.manualBalanceReset = manualBalanceReset;