// Enhanced Voice Recognition System with Google Web Speech API
class VoiceRecognitionSystem {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isActivated = false;
        this.permissionGranted = false;
        this.lastTranscript = '';
        this.retryCount = 0;
        this.maxRetries = 3;
        this.restartTimer = null;
        this.init();
    }

    init() {
        this.checkBrowserSupport();
        this.setupVoiceRecognition();
        this.setupEventListeners();
        this.requestInitialPermission();
    }
    
    checkBrowserSupport() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showNotification('Voice recognition not supported in this browser. Please use Chrome, Edge, or Safari.', 'error');
            return false;
        }
        return true;
    }
    
    async requestInitialPermission() {
        try {
            // Try to get microphone permission
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Stop the stream immediately after getting permission
            stream.getTracks().forEach(track => track.stop());
            this.permissionGranted = true;
            console.log('Microphone permission granted');
        } catch (error) {
            console.warn('Microphone permission denied or not available:', error);
            this.showNotification('Microphone permission required for voice recognition', 'warning');
        }
    }

    setupVoiceRecognition() {
        if (!this.checkBrowserSupport()) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configure recognition settings
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'hi-IN'; // Set to Hindi-India for better Hinglish recognition
        this.recognition.maxAlternatives = 3;
        
        // Event handlers
        this.recognition.onstart = () => {
            this.isListening = true;
            this.retryCount = 0;
            this.updateVoiceStatus('🎤 Listening for "HI POS"...', true);
            this.updateVoiceButton(true);
            console.log('Voice recognition started');
        };

        this.recognition.onresult = (event) => {
            let transcript = '';
            let isFinal = false;
            
            // Process all results
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                transcript += result[0].transcript;
                if (result.isFinal) {
                    isFinal = true;
                }
            }
            
            // Only process final results to avoid duplicates
            if (isFinal && transcript.trim() && transcript !== this.lastTranscript) {
                this.lastTranscript = transcript;
                console.log('Voice input:', transcript);
                this.processVoiceCommand(transcript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Voice recognition error:', event.error);
            this.handleVoiceError(event.error);
        };

        this.recognition.onend = () => {
            console.log('Voice recognition ended');
            this.isListening = false;
            this.updateVoiceButton(false);
            
            // Auto-restart if was intentionally listening and no errors
            if (this.isActivated && this.retryCount < this.maxRetries) {
                this.restartTimer = setTimeout(() => {
                    if (this.isActivated) {
                        console.log('Auto-restarting voice recognition');
                        this.startListening();
                    }
                }, 1000);
            } else {
                this.updateVoiceStatus('Voice recognition stopped', false);
            }
        };
    }

    setupEventListeners() {
        const startBtn = document.getElementById('startVoiceListening');
        const stopBtn = document.getElementById('stopVoiceListening');
        const globalBtn = document.getElementById('globalVoiceBtn');
        const processOrderBtn = document.getElementById('processManualOrder');
        
        if (startBtn) startBtn.addEventListener('click', () => this.startListening());
        if (stopBtn) stopBtn.addEventListener('click', () => this.stopListening());
        if (globalBtn) globalBtn.addEventListener('click', () => this.toggleListening());
        
        // Add voice order processing button in voice order page
        this.addVoiceOrderButtons();
    }
    
    addVoiceOrderButtons() {
        // Add a process order button to voice order page
        const voiceOrderDisplay = document.getElementById('voiceOrderDisplay');
        if (voiceOrderDisplay) {
            // Check if button already exists
            let processBtn = voiceOrderDisplay.querySelector('#processVoiceOrder');
            if (!processBtn) {
                processBtn = document.createElement('button');
                processBtn.id = 'processVoiceOrder';
                processBtn.className = 'process-order-btn';
                processBtn.style.marginTop = '20px';
                processBtn.innerHTML = '🎤 Process Voice Order';
                processBtn.addEventListener('click', () => this.processVoiceOrder());
                voiceOrderDisplay.appendChild(processBtn);
            }
        }
    }
    
    processVoiceOrder() {
        const customerName = document.getElementById('voiceCustomerName')?.value || 'Voice Customer';
        if (window.app) {
            window.app.customerName = customerName;
            window.app.processOrder();
        } else if (window.orderManager) {
            window.orderManager.customerName = customerName;
            window.orderManager.processOrder();
        } else {
            this.showNotification('Order processing system not available', 'error');
        }
    }

    startListening() {
        if (!this.recognition) {
            this.showNotification('Voice recognition not available', 'error');
            return;
        }
        
        if (this.isListening) {
            console.log('Voice recognition already running');
            return;
        }
        
        try {
            // Clear any existing restart timer
            if (this.restartTimer) {
                clearTimeout(this.restartTimer);
                this.restartTimer = null;
            }
            
            this.recognition.start();
            this.showVoiceControls(true);
            console.log('Starting voice recognition...');
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            this.showNotification('Failed to start voice recognition: ' + error.message, 'error');
        }
    }

    stopListening() {
        if (this.restartTimer) {
            clearTimeout(this.restartTimer);
            this.restartTimer = null;
        }
        
        this.isActivated = false;
        
        if (this.recognition && this.isListening) {
            try {
                this.recognition.stop();
                console.log('Stopping voice recognition...');
            } catch (error) {
                console.error('Error stopping voice recognition:', error);
            }
        }
        
        this.updateVoiceStatus('Voice recognition stopped', false);
        this.showVoiceControls(false);
    }

    toggleListening() {
        if (this.isListening || this.isActivated) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    processVoiceCommand(transcript) {
        console.log('Voice command received:', transcript);
        const text = transcript.toLowerCase().trim();
        
        // Check for activation keywords
        if (this.checkActivationKeyword(text)) {
            this.handleActivation();
            return;
        }

        if (this.isActivated) {
            this.processOrderCommand(text, transcript);
        } else {
            // Show activation message
            this.showNotification('🎤 Say "HI POS" to activate voice ordering', 'info');
        }
    }

    checkActivationKeyword(text) {
        // Enhanced activation keywords for better recognition
        const activationKeywords = [
            'hi pos', 'hai pos', 'hey pos', 'हाय पॉस', 'हाई पॉस',
            'hip pos', 'high pos', 'hello pos', 'हैलो पॉस'
        ];
        
        return activationKeywords.some(keyword => {
            // Check both exact match and fuzzy match
            return text.includes(keyword) || this.fuzzyMatch(text, keyword, 0.8);
        });
    }
    
    fuzzyMatch(str1, str2, threshold = 0.8) {
        // Simple fuzzy matching for voice recognition errors
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length >= threshold;
    }
    
    levenshteinDistance(str1, str2) {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[str2.length][str1.length];
    }

    handleActivation() {
        this.isActivated = true;
        this.showNotification('🎤 Voice ordering activated! Speak your order now.', 'success');
        this.updateVoiceStatus('🗣️ Ready for order - speak now', true);
        
        // Play activation sound if available
        this.playActivationSound();
        
        console.log('Voice ordering activated - listening for orders');
    }
    
    playActivationSound() {
        // Create a simple beep sound to confirm activation
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            // Ignore audio errors
        }
    }

    processOrderCommand(text, originalTranscript) {
        console.log('Processing order command:', text);
        
        // Enhanced voice command processing for Hinglish
        const words = text.split(/\s+/);
        let quantity = 1;
        let itemName = '';
        
        // Word to number mappings for English and Hindi
        const WORD_TO_NUMBER = {
            // English numbers
            'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
            'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
            // Hindi numbers
            'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
            'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
            // Hinglish variants
            'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'panch': 5,
            'cheh': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10
        };

        // Extract quantity
        for (let word of words) {
            const cleanWord = word.toLowerCase().replace(/[^a-zA-Z\u0900-\u097F]/g, '');
            if (WORD_TO_NUMBER[cleanWord]) {
                quantity = WORD_TO_NUMBER[cleanWord];
            } else if (!isNaN(word) && parseInt(word) > 0) {
                quantity = parseInt(word);
            }
        }

        // Extract item name (remove quantity words and numbers)
        itemName = words.filter(w => {
            const cleanWord = w.toLowerCase().replace(/[^a-zA-Z\u0900-\u097F]/g, '');
            return !WORD_TO_NUMBER[cleanWord] && isNaN(w);
        }).join(' ').trim();
        
        console.log('Extracted - Quantity:', quantity, 'Item:', itemName);
        
        // Find product using enhanced matching
        const productCode = this.findProductByVoice(itemName, originalTranscript);
        if (productCode && window.MENU_DATA && window.MENU_DATA[productCode]) {
            const item = window.MENU_DATA[productCode];
            this.addItemToOrder({
                code: productCode,
                name: item.name,
                price: item.price,
                quantity: quantity
            });
        } else {
            this.showNotification(`🎤 Item not found: "${itemName}". Try saying the product name clearly.`, 'warning');
            console.log('Available items:', Object.keys(window.MENU_DATA || {}));
        }
    }

    findProductByVoice(itemName, originalTranscript) {
        if (!window.MENU_DATA) {
            console.warn('MENU_DATA not available');
            return null;
        }
        
        const searchText = itemName.toLowerCase().trim();
        const originalText = originalTranscript.toLowerCase().trim();
        
        // Enhanced product aliases for voice recognition
        const VOICE_ALIASES = {
            // Tea items
            'tea': 101, 'chai': 101, 'चाय': 101, 'te': 101,
            'tea powder': 101, 'chai patti': 101, 'चाय पत्ती': 101,
            
            // Sugar items  
            'sugar': 103, 'chini': 103, 'चीनी': 103, 'shakkar': 103,
            
            // Jaggery
            'jaggery': 102, 'gud': 102, 'गुड़': 102,
            
            // Cigarettes
            'cigarette': 201, 'cigaret': 201, 'smoke': 201,
            'gold flake': 201, 'goldflake': 201, 'gold': 201,
            
            // Matches
            'match': 301, 'matches': 301, 'matchbox': 301,
            
            // Coca Cola
            'coke': 401, 'coca cola': 401, 'cocacola': 401, 'cola': 401,
            'cold drink': 401, 'thanda': 401,
            
            // Snacks
            'chips': 501, 'lays': 501, 'wafers': 501,
            'biscuit': 502, 'biscuits': 502, 'cookies': 502,
            'good day': 502, 'goodday': 502,
            
            // Salt
            'salt': 601, 'namak': 601, 'नमक': 601, 'tata salt': 601,
            
            // Butter
            'butter': 602, 'makhan': 602, 'मखन': 602, 'amul': 602,
            
            // Bread
            'bread': 603, 'double roti': 603, 'डबल रोटी': 603,
            
            // Marlboro
            'marlboro': 701, 'marlbro': 701, 'malboro': 701,
            
            // Lighter
            'lighter': 801, 'fire': 801, 'flame': 801
        };
        
        // Direct alias match
        if (VOICE_ALIASES[searchText]) {
            return VOICE_ALIASES[searchText];
        }
        
        // Fuzzy matching with product names
        let bestMatch = null;
        let bestScore = 0;
        
        Object.entries(window.MENU_DATA).forEach(([code, product]) => {
            const productName = product.name.toLowerCase();
            
            // Exact match
            if (productName.includes(searchText) || searchText.includes(productName)) {
                return bestMatch = parseInt(code);
            }
            
            // Fuzzy match score
            const fuzzyScore = this.calculateSimilarity(searchText, productName);
            if (fuzzyScore > bestScore && fuzzyScore > 0.6) {
                bestScore = fuzzyScore;
                bestMatch = parseInt(code);
            }
            
            // Check aliases
            Object.entries(VOICE_ALIASES).forEach(([alias, aliasCode]) => {
                if (aliasCode === parseInt(code)) {
                    const aliasScore = this.calculateSimilarity(searchText, alias);
                    if (aliasScore > bestScore && aliasScore > 0.6) {
                        bestScore = aliasScore;
                        bestMatch = parseInt(code);
                    }
                }
            });
        });
        
        return bestMatch;
    }
    
    calculateSimilarity(str1, str2) {
        // Jaccard similarity for voice recognition
        const set1 = new Set(str1.split(''));
        const set2 = new Set(str2.split(''));
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        return intersection.size / union.size;
    }

    addItemToOrder(command) {
        // Try multiple ways to add item to order
        if (window.orderManager && typeof window.orderManager.addItem === 'function') {
            window.orderManager.addItem(command, command.quantity);
            this.showNotification(`🎤 Added ${command.quantity} x ${command.name}`, 'success');
        } else if (window.app && typeof window.app.addToOrder === 'function') {
            window.app.addToOrder(command, command.quantity);
            this.showNotification(`🎤 Added ${command.quantity} x ${command.name}`, 'success');
        } else {
            // Fallback - add directly to current order if available
            if (window.app && window.app.currentOrder) {
                const existingItem = window.app.currentOrder.find(item => item.code === command.code);
                if (existingItem) {
                    existingItem.quantity += command.quantity;
                    existingItem.total = existingItem.quantity * existingItem.price;
                } else {
                    window.app.currentOrder.push({
                        code: command.code,
                        name: command.name,
                        price: command.price,
                        quantity: command.quantity,
                        total: command.quantity * command.price,
                        voiceAdded: true // Mark as voice-added item
                    });
                }
                window.app.updateOrderDisplay();
                this.showNotification(`🎤 Added ${command.quantity} x ${command.name}`, 'success');
            } else {
                this.showNotification('Could not add item - order system not ready', 'error');
            }
        }
    }

    handleVoiceError(error) {
        console.error('Voice recognition error:', error);
        
        let errorMessage = 'Voice recognition error';
        switch (error) {
            case 'not-allowed':
                errorMessage = 'Microphone permission denied. Please allow microphone access.';
                break;
            case 'no-speech':
                console.log('No speech detected, restarting...');
                if (this.isActivated && this.retryCount < this.maxRetries) {
                    this.retryCount++;
                    return; // Don't show error, just restart
                }
                errorMessage = 'No speech detected';
                break;
            case 'audio-capture':
                errorMessage = 'No microphone found or microphone not working';
                break;
            case 'network':
                errorMessage = 'Network error during voice recognition';
                break;
            case 'aborted':
                console.log('Voice recognition was aborted');
                return; // Don't show error for intentional stops
            default:
                errorMessage = `Voice error: ${error}`;
        }
        
        this.showNotification(errorMessage, 'error');
        
        // Only stop if it's a critical error
        if (['not-allowed', 'audio-capture'].includes(error)) {
            this.stopListening();
        }
    }
    
    updateVoiceButton(isActive) {
        const globalBtn = document.getElementById('globalVoiceBtn');
        if (globalBtn) {
            if (isActive) {
                globalBtn.classList.add('active');
                globalBtn.title = 'Stop Voice Recognition';
            } else {
                globalBtn.classList.remove('active');
                globalBtn.title = 'Start Voice Recognition';
            }
        }
    }

    updateVoiceStatus(message, isActive) {
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceStatusText = document.getElementById('voiceStatusText');
        
        if (voiceStatus && voiceStatusText) {
            voiceStatusText.textContent = message;
            voiceStatus.classList.toggle('hidden', !isActive);
        }
    }

    showVoiceControls(show) {
        const startBtn = document.getElementById('startVoiceListening');
        const stopBtn = document.getElementById('stopVoiceListening');
        
        if (startBtn && stopBtn) {
            startBtn.classList.toggle('hidden', show);
            stopBtn.classList.toggle('hidden', !show);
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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.voiceSystem = new VoiceRecognitionSystem();
});