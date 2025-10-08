/**
 * Google Speech-to-Text Frontend Client
 * Integrates with Python backend for superior voice recognition
 */

class GoogleVoiceClient {
    constructor() {
        this.voiceServiceUrl = 'http://localhost:5001';
        this.isListening = false;
        this.isGlobalListening = false;
        this.currentOrder = [];
        this.totalAmount = 0;
        this.sessionId = this.generateSessionId();
        this.serviceAvailable = false;
        this.retryCount = 0;
        this.maxRetries = 3;
        
        this.init();
        console.log('🎙️ Google Voice Client initialized');
    }
    
    generateSessionId() {
        return 'google_voice_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    async init() {
        try {
            await this.checkServiceStatus();
            this.setupGlobalListening();
            this.createVoiceStatusUI();
            console.log('✅ Google Voice Client ready');
        } catch (error) {
            console.error('❌ Failed to initialize Google Voice Client:', error);
            this.showServiceError();
        }
    }
    
    async checkServiceStatus() {
        try {
            const response = await fetch(`${this.voiceServiceUrl}/api/voice/status`);
            if (response.ok) {
                const status = await response.json();
                this.serviceAvailable = status.success && status.microphone_available;
                
                if (this.serviceAvailable) {
                    console.log('✅ Google Speech Service is available');
                    this.updateVoiceStatus('🎙️ Google Speech ready', 'ready');
                } else {
                    console.warn('⚠️ Microphone not available');
                    this.updateVoiceStatus('⚠️ Microphone not available', 'warning');
                }
                
                return this.serviceAvailable;
            } else {
                throw new Error('Service not responding');
            }
        } catch (error) {
            console.error('❌ Voice service not available:', error);
            this.serviceAvailable = false;
            this.updateVoiceStatus('❌ Voice service offline', 'error');
            return false;
        }
    }
    
    async setupGlobalListening() {
        if (!this.serviceAvailable) {
            console.log('⚠️ Cannot setup global listening - service unavailable');
            return;
        }
        
        console.log('🔄 Setting up global activation listening...');
        this.isGlobalListening = true;
        this.startActivationListening();
    }
    
    async startActivationListening() {
        if (!this.serviceAvailable || !this.isGlobalListening) return;
        
        try {
            console.log('👂 Listening for "HI POS" activation...');
            this.updateVoiceStatus('👂 Say "HI POS" to activate', 'listening');
            
            const response = await fetch(`${this.voiceServiceUrl}/api/voice/listen-activation`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ timeout: 30 })
            });
            
            if (response.ok) {
                const result = await response.json();
                
                if (result.success && result.activated) {
                    console.log('🎯 Activation detected!');
                    await this.handleActivation(result.text);
                } else if (result.text) {
                    console.log(`🗣️ Heard: "${result.text}" (not activation)`);
                }
                
                // Continue listening if still in global mode
                if (this.isGlobalListening && !this.isVoiceOrderActive()) {
                    setTimeout(() => {
                        this.startActivationListening();
                    }, 1000);
                }
            } else {
                throw new Error('Activation listening failed');
            }
        } catch (error) {
            console.error('❌ Activation listening error:', error);
            this.handleListeningError(error);
        }
    }
    
    async handleActivation(activationText) {
        console.log('🎊 Voice activation successful!');
        
        // Show activation notification
        this.showVoiceNotification('🎙️ Voice activated! Opening Voice Order...', 'success');
        
        // Navigate to voice order page
        if (window.posApp) {
            window.posApp.navigateToPage('voice-order');
            window.posApp.addActivity(`Google Speech activated: "${activationText}"`, 'voice');
        }
        
        // Stop global listening
        this.stopGlobalListening();
        
        // Auto-start voice order after delay
        setTimeout(() => {
            const startVoiceBtn = document.getElementById('startVoiceListening');
            if (startVoiceBtn && !startVoiceBtn.classList.contains('hidden')) {
                startVoiceBtn.click();
            }
        }, 1500);
    }
    
    async startVoiceOrder() {
        if (!this.serviceAvailable) {
            this.showServiceError();
            return false;
        }
        
        console.log('🎙️ Starting Google Speech voice order...');
        
        // Reset order state
        this.currentOrder = [];
        this.totalAmount = 0;
        this.sessionId = this.generateSessionId();
        this.updateVoiceOrderDisplay();
        
        try {
            this.isListening = true;
            this.updateVoiceStatus('🎙️ Listening for order...', 'listening');
            
            const response = await fetch(`${this.voiceServiceUrl}/api/voice/listen-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ duration: 15 })
            });
            
            if (response.ok) {
                const result = await response.json();
                await this.processOrderResult(result);
                return true;
            } else {
                throw new Error('Voice order failed');
            }
        } catch (error) {
            console.error('❌ Voice order error:', error);
            this.updateVoiceStatus('❌ Voice order failed', 'error');
            this.showVoiceNotification('Voice order failed. Please try again.', 'error');
            return false;
        } finally {
            this.isListening = false;
        }
    }
    
    async processOrderResult(result) {
        console.log('📝 Processing order result:', result);
        
        const voiceFeedback = document.getElementById('voiceFeedback');
        
        if (result.success && result.items && result.items.length > 0) {
            // Add items to order
            result.items.forEach(item => {
                this.addItemToVoiceOrder(item);
            });
            
            // Show success feedback
            if (voiceFeedback) {
                voiceFeedback.innerHTML = `
                    <div class="voice-status-display success">
                        <i class="fas fa-check-circle" style="color: var(--success-color);"></i>
                        <p><strong>Recognized:</strong> "${result.text}"</p>
                        <p><strong>Added:</strong> ${result.items.map(item => 
                            `${item.quantity}x ${item.name}`
                        ).join(', ')}</p>
                        <p class="confidence">Confidence: ${Math.round(result.confidence * 100)}%</p>
                    </div>
                `;
            }
            
            this.updateVoiceStatus('✅ Order processed successfully', 'success');
            
            // Add activity log
            if (window.posApp) {
                const itemsText = result.items.map(item => `${item.quantity}x ${item.name}`).join(', ');
                window.posApp.addActivity(`Google Speech order: ${itemsText}`, 'voice');
            }
            
            // Audio feedback
            this.playSuccessSound();
            
        } else if (result.text) {
            // Show what was heard but couldn't process
            if (voiceFeedback) {
                const errorType = result.error || 'Unknown issue';
                voiceFeedback.innerHTML = `
                    <div class="voice-status-display warning">
                        <i class="fas fa-exclamation-triangle" style="color: var(--warning-color);"></i>
                        <p><strong>Heard:</strong> "${result.text}"</p>
                        <p><strong>Issue:</strong> ${errorType}</p>
                        <div class="voice-suggestions">
                            <p><strong>Try saying clearly:</strong></p>
                            <ul>
                                <li>"Two chai and one coffee"</li>
                                <li>"Do chai aur ek coffee"</li>
                                <li>"Three veg rice please"</li>
                            </ul>
                        </div>
                    </div>
                `;
            }
            
            this.updateVoiceStatus('⚠️ Speech unclear or no items found', 'warning');
            
        } else {
            // No speech detected or processing error
            const errorMsg = result.error || 'No speech detected';
            if (voiceFeedback) {
                let troubleshootingTips = [];
                
                if (errorMsg.includes('too short') || errorMsg.includes('unclear')) {
                    troubleshootingTips = [
                        'Speak more clearly and slowly',
                        'Make sure you\'re close to the microphone',
                        'Avoid background noise'
                    ];
                } else {
                    troubleshootingTips = [
                        'Check microphone permissions',
                        'Ensure microphone is working',
                        'Try speaking louder'
                    ];
                }
                
                voiceFeedback.innerHTML = `
                    <div class="voice-status-display error">
                        <i class="fas fa-microphone-slash" style="color: var(--danger-color);"></i>
                        <p><strong>Error:</strong> ${errorMsg}</p>
                        <div class="troubleshooting-tips">
                            <p><strong>Troubleshooting:</strong></p>
                            <ul>
                                ${troubleshootingTips.map(tip => `<li>${tip}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                `;
            }
            
            this.updateVoiceStatus('❌ Speech validation failed', 'error');
        }
    }
    
    addItemToVoiceOrder(item) {
        // Find existing item in order
        const existingItem = this.currentOrder.find(orderItem => 
            orderItem.code === item.code
        );
        
        if (existingItem) {
            existingItem.quantity += item.quantity;
            existingItem.total = existingItem.quantity * existingItem.price;
        } else {
            this.currentOrder.push({
                code: item.code,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                total: item.total
            });
        }
        
        this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
        this.updateVoiceOrderDisplay();
        
        // Haptic feedback on mobile
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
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
        
        // Enhanced table with Google Speech branding
        const table = document.createElement('table');
        table.className = 'google-voice-order-table';
        table.innerHTML = `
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
                ${this.currentOrder.map((item, index) => `
                    <tr>
                        <td class="item-name">
                            ${item.name}
                            <small class="google-badge">Google Speech</small>
                        </td>
                        <td class="item-qty">${item.quantity}</td>
                        <td class="item-price">₹${item.price}</td>
                        <td class="item-total">₹${item.total}</td>
                        <td class="item-action">
                            <button class="remove-item-btn" onclick="window.googleVoiceClient.removeOrderItem(${index})" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        
        orderTable.innerHTML = '';
        orderTable.appendChild(table);
        orderTotal.innerHTML = `<strong>Total: ₹${this.totalAmount}</strong>`;
    }
    
    removeOrderItem(index) {
        if (index >= 0 && index < this.currentOrder.length) {
            this.currentOrder.splice(index, 1);
            this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
            this.updateVoiceOrderDisplay();
            
            if (window.posApp) {
                window.posApp.addActivity('Removed item from Google Speech order', 'voice');
            }
        }
    }
    
    stopVoiceOrder() {
        console.log('⏹️ Stopping Google Speech voice order');
        this.isListening = false;
        
        // Show final order status
        if (this.currentOrder.length > 0) {
            this.updateVoiceStatus(`✅ Order complete: ${this.currentOrder.length} items`, 'success');
        } else {
            this.updateVoiceStatus('⚠️ No items in order', 'warning');
        }
        
        // Resume global listening after delay
        setTimeout(() => {
            if (!this.isVoiceOrderActive()) {
                this.setupGlobalListening();
            }
        }, 2000);
    }
    
    stopGlobalListening() {
        console.log('⏹️ Stopping global activation listening');
        this.isGlobalListening = false;
        this.updateVoiceStatus('⏸️ Voice activation paused', 'paused');
    }
    
    async testMicrophone() {
        if (!this.serviceAvailable) {
            this.showServiceError();
            return false;
        }
        
        try {
            console.log('🧪 Testing microphone with Google Speech...');
            this.updateVoiceStatus('🧪 Testing microphone...', 'testing');
            
            const response = await fetch(`${this.voiceServiceUrl}/api/voice/test`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const result = await response.json();
                
                if (result.success) {
                    this.updateVoiceStatus('✅ Microphone test successful', 'success');
                    this.showVoiceNotification(`Microphone test: "${result.message}"`, 'success');
                    return true;
                } else {
                    this.updateVoiceStatus('❌ Microphone test failed', 'error');
                    this.showVoiceNotification(`Test failed: ${result.error}`, 'error');
                    return false;
                }
            } else {
                throw new Error('Test request failed');
            }
        } catch (error) {
            console.error('❌ Microphone test error:', error);
            this.updateVoiceStatus('❌ Test error', 'error');
            this.showVoiceNotification('Microphone test failed', 'error');
            return false;
        }
    }
    
    handleListeningError(error) {
        this.retryCount++;
        
        if (this.retryCount <= this.maxRetries) {
            console.log(`🔄 Retrying voice service (${this.retryCount}/${this.maxRetries})...`);
            
            setTimeout(async () => {
                await this.checkServiceStatus();
                if (this.serviceAvailable && this.isGlobalListening) {
                    this.startActivationListening();
                }
            }, 5000);
        } else {
            console.error('❌ Max retries reached, switching to fallback');
            this.serviceAvailable = false;
            this.updateVoiceStatus('❌ Voice service unavailable', 'error');
            this.showServiceError();
        }
    }
    
    createVoiceStatusUI() {
        // Create enhanced voice status indicator
        const existingStatus = document.getElementById('google-voice-status');
        if (existingStatus) existingStatus.remove();
        
        const voiceStatus = document.createElement('div');
        voiceStatus.id = 'google-voice-status';
        voiceStatus.className = 'google-voice-status';
        voiceStatus.innerHTML = `
            <div class="google-voice-icon">
                <i class="fab fa-google"></i>
                <i class="fas fa-microphone"></i>
            </div>
            <div class="google-voice-tooltip">
                <div class="status-title">Google Speech</div>
                <div class="status-message">Initializing...</div>
            </div>
        `;
        
        // Add enhanced styles
        if (!document.getElementById('google-voice-styles')) {
            const styles = document.createElement('style');
            styles.id = 'google-voice-styles';
            styles.textContent = `
                .google-voice-status {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    background: linear-gradient(135deg, #4285f4, #34a853);
                    border-radius: 50%;
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 16px rgba(66, 133, 244, 0.3);
                    cursor: pointer;
                    z-index: 1000;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    color: white;
                }
                
                .google-voice-status:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(66, 133, 244, 0.4);
                }
                
                .google-voice-icon {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .google-voice-icon .fab {
                    font-size: 16px;
                }
                
                .google-voice-icon .fas {
                    position: absolute;
                    font-size: 10px;
                    bottom: -2px;
                    right: -2px;
                }
                
                .google-voice-status.listening {
                    animation: googlePulse 2s infinite;
                    background: linear-gradient(135deg, #ea4335, #fbbc04);
                }
                
                .google-voice-status.success {
                    background: linear-gradient(135deg, #34a853, #137333);
                }
                
                .google-voice-status.error {
                    background: linear-gradient(135deg, #ea4335, #d33b2c);
                }
                
                .google-voice-status.warning {
                    background: linear-gradient(135deg, #fbbc04, #f9ab00);
                }
                
                @keyframes googlePulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.1); opacity: 0.8; }
                }
                
                .google-voice-tooltip {
                    position: absolute;
                    right: 56px;
                    background: white;
                    color: #333;
                    padding: 12px 16px;
                    border-radius: 12px;
                    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
                    white-space: nowrap;
                    opacity: 0;
                    pointer-events: none;
                    transition: all 0.3s ease;
                    transform: translateX(10px);
                }
                
                .google-voice-status:hover .google-voice-tooltip {
                    opacity: 1;
                    transform: translateX(0);
                }
                
                .status-title {
                    font-weight: 600;
                    font-size: 14px;
                    margin-bottom: 4px;
                    color: #4285f4;
                }
                
                .status-message {
                    font-size: 12px;
                    color: #666;
                }
                
                .google-badge {
                    background: #4285f4;
                    color: white;
                    padding: 2px 6px;
                    border-radius: 10px;
                    font-size: 10px;
                    margin-left: 8px;
                }
                
                .google-voice-order-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 1rem 0;
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
                }
                
                .google-voice-order-table th {
                    background: linear-gradient(135deg, #4285f4, #34a853);
                    color: white;
                    padding: 12px;
                    font-weight: 600;
                }
                
                .google-voice-order-table td {
                    padding: 12px;
                    border-bottom: 1px solid #f0f0f0;
                }
                
                .voice-status-display.success {
                    background: linear-gradient(135deg, #34a853, #137333);
                    color: white;
                    padding: 16px;
                    border-radius: 12px;
                    margin: 8px 0;
                }
                
                .voice-status-display.warning {
                    background: linear-gradient(135deg, #fbbc04, #f9ab00);
                    color: white;
                    padding: 16px;
                    border-radius: 12px;
                    margin: 8px 0;
                }
                
                .voice-status-display.error {
                    background: linear-gradient(135deg, #ea4335, #d33b2c);
                    color: white;
                    padding: 16px;
                    border-radius: 12px;
                    margin: 8px 0;
                }
                
                .voice-suggestions, .troubleshooting-tips {
                    margin-top: 12px;
                    padding: 8px;
                    background: rgba(255,255,255,0.1);
                    border-radius: 8px;
                }
                
                .voice-suggestions ul, .troubleshooting-tips ul {
                    margin: 8px 0;
                    padding-left: 20px;
                }
                
                .voice-suggestions li, .troubleshooting-tips li {
                    margin: 4px 0;
                    font-size: 13px;
                }
                
                @media (max-width: 768px) {
                    .google-voice-status {
                        bottom: 10px;
                        right: 10px;
                        width: 44px;
                        height: 44px;
                    }
                }
            `;
            document.head.appendChild(styles);
        }
        
        // Add click handler for testing
        voiceStatus.addEventListener('click', () => {
            this.testMicrophone();
        });
        
        document.body.appendChild(voiceStatus);
    }
    
    updateVoiceStatus(message, type = 'ready') {
        const status = document.getElementById('google-voice-status');
        if (status) {
            status.className = `google-voice-status ${type}`;
            
            const messageEl = status.querySelector('.status-message');
            if (messageEl) {
                messageEl.textContent = message;
            }
        }
        
        console.log(`🎙️ Voice status: ${message}`);
    }
    
    showVoiceNotification(message, type = 'info') {
        if (window.posApp && window.posApp.showNotification) {
            const duration = type === 'success' ? 3000 : 5000;
            window.posApp.showNotification(message, type, duration);
        } else {
            console.log(`📢 ${message}`);
        }
    }
    
    showServiceError() {
        this.showVoiceNotification(
            'Google Speech service is not available. Please ensure the voice service is running.',
            'error'
        );
        
        // Try to restart service connection
        setTimeout(() => {
            this.checkServiceStatus();
        }, 10000);
    }
    
    playSuccessSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 880; // A5 note
            gainNode.gain.value = 0.1;
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            // Silently fail if audio not supported
        }
    }
    
    // Utility methods
    isVoiceOrderActive() {
        return window.posApp && window.posApp.currentPage === 'voice-order';
    }
    
    getCurrentOrder() {
        return {
            items: this.currentOrder,
            total: this.totalAmount
        };
    }
    
    clearCurrentOrder() {
        this.currentOrder = [];
        this.totalAmount = 0;
        this.updateVoiceOrderDisplay();
    }
    
    getOrderString() {
        if (this.currentOrder.length === 0) return '';
        
        return this.currentOrder.map(item => 
            `${item.quantity}x${item.code}`
        ).join(', ');
    }
}

// Initialize Google Voice Client
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.googleVoiceClient = new GoogleVoiceClient();
        
        // Replace old voice recognition
        if (window.voiceRecognition) {
            console.log('🔄 Replacing with Google Speech client');
        }
        window.voiceRecognition = window.googleVoiceClient;
        
        // Set up voice order controls
        setupGoogleVoiceControls();
    }, 2000);
});

function setupGoogleVoiceControls() {
    const startBtn = document.getElementById('startVoiceListening');
    const stopBtn = document.getElementById('stopVoiceListening');
    
    if (startBtn) {
        startBtn.addEventListener('click', async () => {
            const customerName = document.getElementById('voiceCustomerName').value.trim();
            
            if (!customerName) {
                if (window.posApp) {
                    window.posApp.showNotification('Please enter customer name first', 'warning');
                }
                document.getElementById('voiceCustomerName').focus();
                return;
            }
            
            if (window.googleVoiceClient) {
                const started = await window.googleVoiceClient.startVoiceOrder();
                if (started) {
                    startBtn.classList.add('hidden');
                    stopBtn.classList.remove('hidden');
                    
                    if (window.posApp) {
                        window.posApp.addActivity(`Started Google Speech order for ${customerName}`, 'voice');
                    }
                }
            }
        });
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            if (window.googleVoiceClient) {
                window.googleVoiceClient.stopVoiceOrder();
                
                startBtn.classList.remove('hidden');
                stopBtn.classList.add('hidden');
                
                const order = window.googleVoiceClient.getCurrentOrder();
                if (order.items.length > 0) {
                    processVoiceOrderForCheckout(order);
                } else {
                    if (window.posApp) {
                        window.posApp.showNotification('No items in order', 'warning');
                    }
                }
            }
        });
    }
}

// Export for use in other modules
window.GoogleVoiceClient = GoogleVoiceClient;