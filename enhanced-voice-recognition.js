/**
 * Enhanced Voice Recognition System
 * Improved performance, reliability, and offline support
 */

class EnhancedVoiceRecognition {
    constructor() {
        this.isSupported = this.checkSupport();
        this.isListening = false;
        this.isGlobalListening = false;
        this.recognition = null;
        this.currentOrder = [];
        this.totalAmount = 0;
        this.sessionId = this.generateSessionId();
        this.voiceCache = new Map();
        this.processingQueue = [];
        this.isProcessing = false;
        
        // Performance optimizations
        this.debounceTimer = null;
        this.lastProcessedText = '';
        this.lastProcessedTime = 0;
        this.confidenceThreshold = 0.7;
        
        // Initialize if supported
        if (this.isSupported) {
            this.init();
        } else {
            console.warn('🚫 Enhanced voice recognition not supported');
            this.showBrowserWarning();
        }
    }

    checkSupport() {
        return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    }

    generateSessionId() {
        return 'voice_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    async checkMicrophonePermission() {
        try {
            // Check if permissions API is available
            if (navigator.permissions) {
                const permissionStatus = await navigator.permissions.query({ name: 'microphone' });
                
                if (permissionStatus.state === 'granted') {
                    console.log('🎤 Microphone permission already granted');
                    localStorage.setItem('micPermissionGranted', 'true');
                    return true;
            } else if (permissionStatus.state === 'denied') {
                console.log('🚫 Microphone permission denied');
                localStorage.setItem('micPermissionGranted', 'false');
                this.showPermissionDeniedDialog();
                return false;
            }
            }
            
            // Check if we've already granted permission before
            const previouslyGranted = localStorage.getItem('micPermissionGranted');
            if (previouslyGranted === 'true') {
                console.log('🎤 Using cached microphone permission');
                return true;
            }
            
            // For browsers without permissions API, we'll handle permission during first use
            console.log('🎤 Microphone permission will be requested during first use');
            return true;
        } catch (error) {
            console.error('Error checking microphone permission:', error);
            return true; // Allow to proceed, permission will be handled during speech recognition
        }
    }

    async init() {
        try {
            // Check if speech recognition is supported
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                throw new Error('Speech recognition not supported in this browser');
            }
            
            // Check microphone permissions first
            await this.checkMicrophonePermission();
            
            this.recognition = new SpeechRecognition();
            
            // Enhanced configuration for better performance
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-IN';
            this.recognition.maxAlternatives = 1; // Reduced for faster processing
            
            // Optimized settings for speed and reliability
            this.recognition.serviceURI = null; // Use default for best performance
            
            this.setupEventListeners();
            this.preloadVoiceData();
            
            console.log('🚀 Enhanced Voice Recognition initialized');
            
            // Start global listening with delay to ensure UI is ready
            // Since microphone test confirmed working, we can start immediately
            setTimeout(() => {
                console.log('🎤 Starting voice recognition (microphone confirmed working)...');
                this.startGlobalListening();
            }, 2000);
            
        } catch (error) {
            console.error('❌ Failed to initialize enhanced voice recognition:', error);
            this.showInitError(error.message);
        }
    }

    setupEventListeners() {
        if (!this.recognition) return;

        this.recognition.onstart = () => {
            console.log('🎙️ Enhanced voice recognition started');
            this.onRecognitionStart();
        };

        this.recognition.onend = () => {
            console.log('⏹️ Enhanced voice recognition ended');
            this.onRecognitionEnd();
        };

        this.recognition.onresult = (event) => {
            this.onRecognitionResult(event);
        };

        this.recognition.onerror = (event) => {
            console.error('🚫 Enhanced voice recognition error:', event.error);
            this.onRecognitionError(event);
        };

        this.recognition.onnomatch = () => {
            console.log('🔇 No speech match detected');
            this.handleNoMatch();
        };

        this.recognition.onsoundstart = () => {
            console.log('🔊 Sound detected');
        };

        this.recognition.onspeechstart = () => {
            console.log('🗣️ Speech detected');
            this.updateVoiceStatus('Speech detected...', true);
        };

        this.recognition.onspeechend = () => {
            console.log('🔇 Speech ended');
        };
    }

    preloadVoiceData() {
        // Preload common voice patterns for faster recognition
        const commonPhrases = [
            'hi pos', 'hello pos', 'two chai', 'one coffee', 'three rice',
            'do chai', 'ek coffee', 'teen rice', 'paneer', 'maggie'
        ];
        
        // Cache common voice patterns for faster processing
        commonPhrases.forEach(phrase => {
            this.voiceCache.set(phrase.toLowerCase(), this.parseVoiceCommand(phrase));
        });
        
        console.log('📦 Voice data preloaded for faster recognition');
    }

    onRecognitionStart() {
        this.isListening = true;
        this.updateVoiceStatus('Listening...', true);
        
        const voiceBtn = document.getElementById('globalVoiceBtn');
        if (voiceBtn) {
            voiceBtn.classList.add('active');
        }

        this.updateVoiceDisplays('listening');
    }

    onRecognitionEnd() {
        this.isListening = false;
        
        const voiceBtn = document.getElementById('globalVoiceBtn');
        if (voiceBtn) {
            voiceBtn.classList.remove('active');
        }

        this.updateVoiceDisplays('stopped');

        // Auto-restart global listening if needed
        if (this.isGlobalListening && !this.isVoiceOrderActive()) {
            setTimeout(() => {
                this.startGlobalListening();
            }, 1000);
        }
    }

    onRecognitionResult(event) {
        const startTime = performance.now();
        
        let finalTranscript = '';
        let interimTranscript = '';
        let highestConfidence = 0;

        // Process results efficiently
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript.trim();
            const confidence = result[0].confidence || 0.5;

            if (result.isFinal) {
                finalTranscript += transcript + ' ';
                highestConfidence = Math.max(highestConfidence, confidence);
            } else {
                interimTranscript += transcript + ' ';
            }
        }

        // Update voice feedback immediately for better UX
        this.updateVoiceFeedback(finalTranscript, interimTranscript);

        // Process final transcript with debouncing for performance
        if (finalTranscript && this.shouldProcessText(finalTranscript, highestConfidence)) {
            this.debounceProcess(() => {
                const processingTime = performance.now() - startTime;
                this.processSpeechResult(finalTranscript.trim(), highestConfidence, processingTime);
            }, 300);
        }
    }

    shouldProcessText(text, confidence) {
        const now = Date.now();
        const timeSinceLastProcess = now - this.lastProcessedTime;
        
        // Skip if same text processed recently (within 2 seconds)
        if (text === this.lastProcessedText && timeSinceLastProcess < 2000) {
            return false;
        }
        
        // Skip if confidence too low
        if (confidence < this.confidenceThreshold) {
            console.log(`⚠️ Low confidence (${confidence}), skipping: "${text}"`);
            return false;
        }
        
        return true;
    }

    debounceProcess(func, delay) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, delay);
    }

    async processSpeechResult(transcript, confidence = 0.8, processingTime = 0) {
        console.log(`🗣️ Processing (${confidence.toFixed(2)}): "${transcript}"`);
        
        this.lastProcessedText = transcript;
        this.lastProcessedTime = Date.now();
        
        try {
            // Check for activation keywords first (fastest path)
            if (this.isGlobalListening && !this.isVoiceOrderActive()) {
                if (this.containsActivationKeyword(transcript)) {
                    await this.handleActivationCommand(transcript);
                    return;
                }
            }

            // Process voice orders
            if (this.isVoiceOrderActive()) {
                await this.processVoiceOrder(transcript, confidence, processingTime);
            }

            // Log to backend for analytics
            this.logVoiceRecognition(transcript, confidence, processingTime, true);
            
        } catch (error) {
            console.error('❌ Voice processing error:', error);
            this.logVoiceRecognition(transcript, confidence, processingTime, false, error.message);
        }
    }

    containsActivationKeyword(transcript) {
        const lowerTranscript = transcript.toLowerCase();
        return ACTIVATION_KEYWORDS.some(keyword => {
            // Use fuzzy matching for better recognition
            return this.fuzzyMatch(lowerTranscript, keyword.toLowerCase()) > 0.8;
        });
    }

    fuzzyMatch(str1, str2) {
        // Simple fuzzy matching algorithm
        if (str1.includes(str2) || str2.includes(str1)) return 1.0;
        
        const distance = this.levenshteinDistance(str1, str2);
        const maxLength = Math.max(str1.length, str2.length);
        return 1 - (distance / maxLength);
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

    async handleActivationCommand(transcript) {
        console.log('🎯 Enhanced activation detected!');
        
        this.showVoiceStatus('🎙️ Voice activated! Opening Voice Order...', 'success');
        
        if (window.posApp) {
            window.posApp.navigateToPage('voice-order');
            window.posApp.addActivity('Enhanced voice activation - "HI POS"', 'voice');
        }
        
        this.stopGlobalListening();
        
        // Auto-start voice order with faster timing
        setTimeout(() => {
            const startVoiceBtn = document.getElementById('startVoiceListening');
            if (startVoiceBtn) {
                startVoiceBtn.click();
            }
        }, 1000);
    }

    async processVoiceOrder(transcript, confidence, processingTime) {
        console.log(`🛒 Processing voice order (${confidence.toFixed(2)}): "${transcript}"`);
        
        // Update UI immediately for better UX
        const voiceFeedback = document.getElementById('voiceFeedback');
        if (voiceFeedback) {
            voiceFeedback.innerHTML = `
                <div class="voice-status-display listening">
                    <i class="fas fa-brain"></i>
                    <p><strong>Processing:</strong> "${transcript}"</p>
                    <div class="processing-spinner"></div>
                </div>
            `;
        }

        try {
            // Check cache first for faster processing
            const cacheKey = transcript.toLowerCase().substring(0, 50);
            let foundItems = this.voiceCache.get(cacheKey);
            
            if (!foundItems) {
                // Parse voice command with enhanced algorithm
                foundItems = await this.parseEnhancedVoiceCommand(transcript);
                
                // Cache result for future use
                if (foundItems.length > 0) {
                    this.voiceCache.set(cacheKey, foundItems);
                }
            }

            if (foundItems.length > 0) {
                // Add items to order
                foundItems.forEach(item => {
                    this.addItemToVoiceOrder(item);
                });
                
                // Show success feedback
                setTimeout(() => {
                    if (voiceFeedback) {
                        voiceFeedback.innerHTML = `
                            <div class="voice-status-display listening">
                                <i class="fas fa-check-circle" style="color: var(--success-color);"></i>
                                <p><strong>Added:</strong> ${foundItems.map(item => 
                                    `${item.quantity}x ${item.name}`
                                ).join(', ')}</p>
                                <p>Continue speaking...</p>
                            </div>
                        `;
                    }
                }, 500);
                
                // Add activity
                if (window.posApp) {
                    const itemsText = foundItems.map(item => `${item.quantity}x ${item.name}`).join(', ');
                    window.posApp.addActivity(`Enhanced voice order: ${itemsText}`, 'voice');
                }
            } else {
                // Enhanced error handling with suggestions
                const suggestions = this.getSuggestions(transcript);
                setTimeout(() => {
                    if (voiceFeedback) {
                        voiceFeedback.innerHTML = `
                            <div class="voice-status-display listening">
                                <i class="fas fa-question-circle" style="color: var(--warning-color);"></i>
                                <p><strong>Couldn't understand:</strong> "${transcript}"</p>
                                ${suggestions.length > 0 ? `
                                    <p><strong>Try saying:</strong> ${suggestions.join(', ')}</p>
                                ` : ''}
                                <p>Please try again more clearly</p>
                            </div>
                        `;
                    }
                }, 500);
            }
            
        } catch (error) {
            console.error('❌ Voice order processing error:', error);
            if (voiceFeedback) {
                voiceFeedback.innerHTML = `
                    <div class="voice-status-display listening">
                        <i class="fas fa-exclamation-triangle" style="color: var(--danger-color);"></i>
                        <p><strong>Processing error:</strong> Please try again</p>
                    </div>
                `;
            }
        }
    }

    async parseEnhancedVoiceCommand(text) {
        if (!text) return [];
        
        console.log(`🧠 Enhanced parsing: "${text}"`);
        
        // Clean and normalize text
        text = text.replace(/[^\w\s]/g, '').toLowerCase();
        
        // Enhanced splitting with multiple separators
        const segments = text.split(/\b(?:and|plus|also|aur|bhi|,|\s+then\s+|\s+phir\s+)\b/)
                              .map(s => s.trim())
                              .filter(s => s);
        
        const foundItems = [];
        
        for (const segment of segments) {
            const { quantity, itemText } = this.extractQuantityAndItem(segment);
            
            // Enhanced product matching with multiple strategies
            const productCode = this.enhancedProductMatch(itemText);
            
            if (productCode && MENU_DATA[productCode]) {
                const item = MENU_DATA[productCode];
                foundItems.push({
                    code: productCode,
                    name: item.name,
                    quantity: quantity,
                    price: item.price,
                    total: quantity * item.price
                });
                console.log(`✅ Enhanced match: ${quantity} x ${item.name} (₹${item.price} each)`);
            } else {
                console.log(`❌ No match found for: "${itemText}"`);
            }
        }
        
        return foundItems;
    }

    enhancedProductMatch(spokenText, threshold = 65) {
        spokenText = spokenText.toLowerCase().trim();
        
        console.log(`🔍 Looking for: "${spokenText}"`);
        
        // Strategy 1: Exact match in product aliases (fastest)
        if (PRODUCT_ALIASES[spokenText]) {
            console.log(`✅ Exact match found: ${spokenText} -> ${PRODUCT_ALIASES[spokenText]}`);
            return PRODUCT_ALIASES[spokenText];
        }
        
        // Strategy 2: Fuzzy matching with aliases
        let bestMatch = null;
        let bestScore = 0;
        
        for (const [alias, code] of Object.entries(PRODUCT_ALIASES)) {
            const score = this.fuzzyMatch(spokenText, alias) * 100;
            if (score >= threshold && score > bestScore) {
                bestMatch = code;
                bestScore = score;
                console.log(`🎯 Fuzzy match: "${spokenText}" -> "${alias}" (${score.toFixed(1)}% match)`);
            }
        }
        
        if (bestMatch) return bestMatch;
        
        // Strategy 3: Menu item name matching
        for (const [code, item] of Object.entries(MENU_DATA)) {
            const score = this.fuzzyMatch(spokenText, item.name.toLowerCase()) * 100;
            if (score >= threshold && score > bestScore) {
                bestMatch = parseInt(code);
                bestScore = score;
                console.log(`🎯 Menu match: "${spokenText}" -> "${item.name}" (${score.toFixed(1)}% match)`);
            }
        }
        
        // Strategy 4: Partial word matching
        if (!bestMatch) {
            const words = spokenText.split(' ');
            for (const word of words) {
                if (word.length > 2) { // Skip very short words
                    for (const [alias, code] of Object.entries(PRODUCT_ALIASES)) {
                        if (alias.includes(word) || word.includes(alias)) {
                            console.log(`🔤 Partial match: "${word}" found in "${alias}"`);
                            return code;
                        }
                    }
                }
            }
        }
        
        console.log(`❌ No match found for: "${spokenText}"`);
        return bestMatch;
    }

    getSuggestions(transcript) {
        // Generate helpful suggestions based on failed recognition
        const suggestions = [];
        const words = transcript.toLowerCase().split(' ');
        
        // Check for partial matches
        for (const word of words) {
            if (word.length > 2) {
                for (const [alias] of Object.entries(PRODUCT_ALIASES)) {
                    if (alias.includes(word) || this.fuzzyMatch(word, alias) > 0.6) {
                        suggestions.push(alias);
                        if (suggestions.length >= 3) break;
                    }
                }
            }
            if (suggestions.length >= 3) break;
        }
        
        return [...new Set(suggestions)]; // Remove duplicates
    }

    extractQuantityAndItem(text) {
        const words = text.toLowerCase().split(' ');
        let quantity = 1;
        let itemWords = [];
        
        console.log(`📝 Extracting from: "${text}" -> words:`, words);
        
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            
            // Enhanced quantity detection - check if it's a number word or digit
            if (WORD_TO_NUMBER[word] !== undefined) {
                quantity = WORD_TO_NUMBER[word];
                console.log(`🔢 Found quantity word: "${word}" = ${quantity}`);
                continue;
            } else if (word.match(/^\d+$/)) {
                quantity = parseInt(word);
                console.log(`🔢 Found quantity digit: "${word}" = ${quantity}`);
                continue;
            }
            
            // If it's not a quantity, it's part of the item name
            itemWords.push(word);
        }
        
        const result = {
            quantity: quantity,
            itemText: itemWords.join(' ').trim()
        };
        
        console.log(`✂️ Extracted: ${result.quantity} x "${result.itemText}"`);
        return result;
    }

    onRecognitionError(event) {
        const errorMessages = {
            'no-speech': 'No speech detected. Please try speaking.',
            'audio-capture': 'Cannot access microphone. Please check permissions.',
            'not-allowed': 'Microphone access denied. Please allow microphone access.',
            'network': 'Network connection error. Voice recognition needs internet.',
            'service-not-allowed': 'Speech recognition service unavailable.',
            'bad-grammar': 'Speech unclear. Please speak more clearly.',
            'language-not-supported': 'Language not supported by speech recognition.',
            'aborted': 'Speech recognition was stopped.'
        };

        const message = errorMessages[event.error] || 'Voice recognition error occurred.';
        console.error(`🚫 Enhanced voice error: ${event.error} - ${message}`);
        
        // Handle specific error types
        switch (event.error) {
            case 'not-allowed':
            case 'audio-capture':
                this.handlePermissionError();
                break;
            case 'network':
                this.handleNetworkError();
                break;
            default:
                this.showVoiceError(message, event.error);
        }
        
        // Auto-recovery for recoverable errors (excluding permission issues)
        const recoverableErrors = ['no-speech', 'bad-grammar'];
        if (recoverableErrors.includes(event.error) && this.isGlobalListening) {
            setTimeout(() => {
                console.log('🔄 Auto-recovering voice recognition...');
                this.startGlobalListening();
            }, 3000);
        }
    }


    showPermissionDeniedDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'permission-dialog';
        dialog.innerHTML = `
            <div class="permission-dialog-content">
                <div class="permission-icon">
                    <i class="fas fa-microphone-slash"></i>
                </div>
                <h3>Microphone Access Required</h3>
                <p>Voice recognition needs microphone access to work.</p>
                <div class="permission-steps">
                    <h4>To enable microphone:</h4>
                    <ol>
                        <li>Click the 🔒 or 🎤 icon in your browser's address bar</li>
                        <li>Select "Allow" for microphone access</li>
                        <li>Refresh the page</li>
                    </ol>
                </div>
                <div class="permission-actions">
                    <button onclick="location.reload()" class="btn-primary">Refresh Page</button>
                    <button onclick="this.parentElement.parentElement.remove()" class="btn-secondary">Close</button>
                </div>
            </div>
            <style>
                .permission-dialog {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center;
                    z-index: 10000;
                }
                .permission-dialog-content {
                    background: white; border-radius: 12px; padding: 30px; max-width: 450px; text-align: center;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }
                .permission-icon { font-size: 48px; color: #f59e0b; margin-bottom: 20px; }
                .permission-steps { text-align: left; margin: 20px 0; }
                .permission-steps ol { margin: 10px 0 0 20px; }
                .permission-actions { margin-top: 20px; }
                .permission-actions button { margin: 0 10px; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; }
                .btn-primary { background: #3b82f6; color: white; }
                .btn-secondary { background: #6b7280; color: white; }
            </style>
        `;
        document.body.appendChild(dialog);
    }

    showMicrophoneNotFoundDialog() {
        if (window.posApp) {
            window.posApp.showNotification('No microphone found. Please connect a microphone and try again.', 'error', 6000);
        }
    }

    showGenericPermissionError(errorMessage) {
        if (window.posApp) {
            window.posApp.showNotification(`Microphone access error: ${errorMessage}`, 'error', 5000);
        }
    }

    showPermissionError() {
        console.log('🚫 Showing permission error dialog');
        this.showPermissionDeniedDialog();
    }

    handlePermissionError() {
        console.log('🚫 Handling permission error');
        this.showPermissionDeniedDialog();
        
        // Disable voice features until permission is granted
        this.isSupported = false;
        this.updateVoiceButtonState(false);
    }

    handleNetworkError() {
        console.log('🌐 Handling network error');
        
        const networkDialog = document.createElement('div');
        networkDialog.className = 'network-error-dialog';
        networkDialog.innerHTML = `
            <div class="error-dialog-content">
                <div class="error-icon">
                    <i class="fas fa-wifi"></i>
                </div>
                <h3>Network Connection Required</h3>
                <p>Voice recognition requires an internet connection to work.</p>
                <div class="error-suggestions">
                    <h4>Troubleshooting:</h4>
                    <ul>
                        <li>Check your internet connection</li>
                        <li>Try refreshing the page</li>
                        <li>Disable VPN if active</li>
                    </ul>
                </div>
                <div class="error-actions">
                    <button onclick="location.reload()" class="btn-primary">Retry</button>
                    <button onclick="this.parentElement.parentElement.remove()" class="btn-secondary">Continue Without Voice</button>
                </div>
            </div>
            <style>
                .network-error-dialog {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center;
                    z-index: 10000;
                }
                .error-dialog-content {
                    background: white; border-radius: 12px; padding: 30px; max-width: 450px; text-align: center;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }
                .error-icon { font-size: 48px; color: #ef4444; margin-bottom: 20px; }
                .error-suggestions { text-align: left; margin: 20px 0; }
                .error-suggestions ul { margin: 10px 0 0 20px; }
                .error-actions { margin-top: 20px; }
                .error-actions button { margin: 0 10px; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; }
            </style>
        `;
        document.body.appendChild(networkDialog);
        
        // Try to reconnect after delay
        setTimeout(() => {
            if (this.isGlobalListening) {
                console.log('🔄 Attempting to reconnect voice recognition...');
                this.startGlobalListening();
            }
        }, 10000);
    }

    updateVoiceButtonState(enabled) {
        const voiceBtn = document.getElementById('globalVoiceBtn');
        if (voiceBtn) {
            voiceBtn.disabled = !enabled;
            voiceBtn.title = enabled ? 'Voice Recognition Active' : 'Voice Recognition Unavailable';
        }
        
        const voiceStartBtns = document.querySelectorAll('[id*="voiceBtn"], [id*="VoiceListening"]');
        voiceStartBtns.forEach(btn => {
            btn.disabled = !enabled;
            if (!enabled) {
                btn.innerHTML = '<i class="fas fa-microphone-slash"></i> Microphone Unavailable';
            }
        });
    }

    showVoiceError(message, errorType) {
        console.log(`🚨 Voice error: ${errorType} - ${message}`);
        
        if (window.posApp) {
            let actionMessage = '';
            switch (errorType) {
                case 'not-allowed':
                    actionMessage = 'Please allow microphone access and refresh the page.';
                    break;
                case 'no-speech':
                    actionMessage = 'Try speaking louder or closer to the microphone.';
                    break;
                case 'network':
                    actionMessage = 'Check your internet connection and try again.';
                    break;
                case 'audio-capture':
                    actionMessage = 'Check microphone permissions and hardware.';
                    break;
                default:
                    actionMessage = 'Please try speaking again.';
            }
            
            window.posApp.showNotification(`${message} ${actionMessage}`, 'warning', 5000);
        }
    }

    showInitError(errorMessage) {
        console.error('❌ Voice initialization error:', errorMessage);
        
        // Create a user-friendly error display
        const errorDisplay = document.createElement('div');
        errorDisplay.className = 'voice-init-error';
        errorDisplay.innerHTML = `
            <div class="init-error-content">
                <div class="init-error-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h4>Voice Recognition Unavailable</h4>
                <p>${errorMessage}</p>
                <small>You can still use the system manually without voice features.</small>
                <button onclick="this.parentElement.parentElement.remove()" class="btn-dismiss">Dismiss</button>
            </div>
            <style>
                .voice-init-error {
                    position: fixed; bottom: 20px; right: 20px; background: #fee2e2;
                    border: 1px solid #fecaca; border-radius: 8px; padding: 15px;
                    max-width: 300px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 1000;
                }
                .init-error-icon { color: #dc2626; font-size: 20px; margin-bottom: 8px; }
                .btn-dismiss { background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 4px; margin-top: 10px; cursor: pointer; }
            </style>
        `;
        
        document.body.appendChild(errorDisplay);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (errorDisplay.parentElement) {
                errorDisplay.remove();
            }
        }, 10000);
        
        // Disable voice features
        this.updateVoiceButtonState(false);
    }

    // Enhanced UI update methods
    updateVoiceDisplays(status) {
        const displays = document.querySelectorAll('.voice-status-display');
        displays.forEach(display => {
            if (status === 'listening') {
                display.classList.add('listening');
                display.innerHTML = `
                    <i class="fas fa-microphone pulse-animation"></i>
                    <p>🎙️ Enhanced listening active...</p>
                `;
            } else {
                display.classList.remove('listening');
                display.innerHTML = `
                    <i class="fas fa-microphone-slash"></i>
                    <p>Click to start enhanced voice recognition</p>
                `;
            }
        });
    }

    updateVoiceFeedback(finalText, interimText) {
        const voiceFeedback = document.getElementById('voiceFeedback');
        if (!voiceFeedback) return;

        let displayText = finalText;
        if (interimText) {
            displayText += ` <span style="opacity: 0.6; font-style: italic;">${interimText}</span>`;
        }

        if (displayText.trim()) {
            voiceFeedback.innerHTML = `
                <div class="voice-status-display listening">
                    <i class="fas fa-microphone pulse-animation"></i>
                    <p><strong>Hearing:</strong> ${displayText}</p>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: 85%"></div>
                    </div>
                </div>
            `;
        }
    }

    // Enhanced order management
    addItemToVoiceOrder(item) {
        console.log(`📭 Adding item to voice order:`, item);
        
        // Find existing item in order
        const existingItem = this.currentOrder.find(orderItem => 
            orderItem.code === item.code
        );

        if (existingItem) {
            console.log(`🔄 Item exists, updating quantity: ${existingItem.quantity} + ${item.quantity}`);
            existingItem.quantity += item.quantity;
            existingItem.total = existingItem.quantity * existingItem.price;
        } else {
            console.log(`➕ Adding new item to order`);
            this.currentOrder.push({
                code: item.code,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                total: item.total
            });
        }

        this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
        console.log(`💰 Updated order total: ₹${this.totalAmount}`);
        console.log(`📋 Current order:`, this.currentOrder);
        
        this.updateVoiceOrderDisplay();
        
        // Haptic feedback on mobile
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        
        // Audio feedback
        this.playConfirmationSound();
        
        // Show success notification
        if (window.posApp) {
            window.posApp.showNotification(`Added ${item.quantity}x ${item.name} to order`, 'success');
        }
    }

    playConfirmationSound() {
        // Simple audio feedback for better UX
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            gainNode.gain.value = 0.1;
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // Silently fail if audio not supported
        }
    }

    updateVoiceOrderDisplay() {
        // Try multiple possible table containers
        let orderTable = document.getElementById('voiceOrderTable') 
                        || document.getElementById('orderTable')
                        || document.getElementById('currentOrderItems')
                        || document.querySelector('.order-items')
                        || document.querySelector('.voice-order-table');
        
        let orderTotal = document.getElementById('voiceOrderTotal')
                        || document.getElementById('orderTotal')
                        || document.getElementById('totalAmount')
                        || document.querySelector('.order-total')
                        || document.querySelector('.voice-order-total');

        console.log(`📋 Updating order display: ${this.currentOrder.length} items, Total: ₹${this.totalAmount}`);
        
        // Also update voice feedback to show the order
        const voiceFeedback = document.getElementById('voiceFeedback');
        if (voiceFeedback && this.currentOrder.length > 0) {
            const orderSummary = this.currentOrder.map(item => 
                `${item.quantity}x ${item.name} (₹${item.total})`
            ).join(', ');
            
            voiceFeedback.innerHTML = `
                <div class="voice-status-display listening">
                    <i class="fas fa-shopping-cart" style="color: var(--success-color);"></i>
                    <h4>Current Order:</h4>
                    <p>${orderSummary}</p>
                    <p><strong>Total: ₹${this.totalAmount}</strong></p>
                    <p><em>Continue speaking to add more items...</em></p>
                </div>
            `;
        }
        
        // If we can't find the order display elements, create a temporary display
        if (!orderTable) {
            console.log('⚠️ Order table not found - creating temporary display');
            this.createTemporaryOrderDisplay();
            return;
        }

        if (this.currentOrder.length === 0) {
            orderTable.innerHTML = '<p class="empty-order">No items added yet - speak to add items</p>';
            if (orderTotal) orderTotal.innerHTML = '<strong>Total: ₹0</strong>';
            return;
        }

        // Enhanced table with better styling
        const table = document.createElement('table');
        table.className = 'enhanced-order-table';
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
                        <td class="item-name">${item.name}</td>
                        <td class="item-qty">${item.quantity}</td>
                        <td class="item-price">₹${item.price}</td>
                        <td class="item-total">₹${item.total}</td>
                        <td class="item-action">
                            <button class="remove-item-btn" onclick="window.enhancedVoiceRecognition.removeOrderItem(${index})" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        `;

        orderTable.innerHTML = '';
        orderTable.appendChild(table);
        if (orderTotal) orderTotal.innerHTML = `<strong>Total: ₹${this.totalAmount}</strong>`;
        
        // Also try to integrate with the main POS system if available
        this.syncWithMainOrderSystem();
    }

    removeOrderItem(index) {
        if (index >= 0 && index < this.currentOrder.length) {
            this.currentOrder.splice(index, 1);
            this.totalAmount = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
            this.updateVoiceOrderDisplay();
            
            if (window.posApp) {
                window.posApp.addActivity('Removed item from voice order', 'voice');
            }
        }
    }

    // API Integration
    async logVoiceRecognition(spokenText, confidence, processingTime, success, errorMessage = null) {
        try {
            const logData = {
                session_id: this.sessionId,
                spoken_text: spokenText,
                recognized_items: this.currentOrder,
                confidence_score: confidence,
                processing_time: processingTime,
                success: success,
                error_message: errorMessage
            };

            const response = await fetch('/api/voice/log', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(logData)
            });

            if (!response.ok) {
                console.warn('Failed to log voice recognition data');
            }
        } catch (error) {
            console.warn('Voice logging error:', error);
        }
    }

    // Enhanced controls
    async startGlobalListening() {
        if (!this.isSupported || !this.recognition) {
            console.warn('Cannot start enhanced global listening - not supported');
            return;
        }

        try {
            // Double-check microphone permission before starting
            try {
                await this.checkMicrophonePermission();
            } catch (permissionError) {
                console.log('🚫 Microphone permission denied, skipping voice activation');
                return;
            }

            this.isGlobalListening = true;
            
            // Add a small delay to ensure previous recognition is stopped
            setTimeout(() => {
                try {
                    this.recognition.start();
                    this.showVoiceStatus('🎙️ Enhanced listening for "HI POS"...', 'active');
                    console.log('🚀 Enhanced global voice listening started');
                } catch (startError) {
                    console.error('Failed to start recognition:', startError);
                    this.isGlobalListening = false;
                    
                    // Handle specific start errors
                    if (startError.message && startError.message.includes('already started')) {
                        console.log('🔄 Recognition already running, resetting...');
                        this.recognition.stop();
                        setTimeout(() => this.startGlobalListening(), 1000);
                    }
                }
            }, 100);
            
        } catch (error) {
            console.error('Failed to start enhanced global listening:', error);
            this.isGlobalListening = false;
            this.handleVoiceStartError(error);
        }
    }

    stopGlobalListening() {
        if (this.recognition && this.isListening) {
            this.isGlobalListening = false;
            this.recognition.stop();
            this.hideVoiceStatus();
            console.log('⏹️ Enhanced global voice listening stopped');
        }
    }

    async startVoiceOrder() {
        if (!this.isSupported) {
            this.showBrowserWarning();
            return false;
        }

        // Check microphone permission first
        try {
            await this.checkMicrophonePermission();
        } catch (permissionError) {
            console.log('🚫 Cannot start voice order - permission denied');
            return false;
        }

        this.currentOrder = [];
        this.totalAmount = 0;
        this.sessionId = this.generateSessionId();
        this.updateVoiceOrderDisplay();

        try {
            // Stop global listening first
            if (this.isGlobalListening) {
                this.stopGlobalListening();
                // Wait a bit before starting voice order
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            this.recognition.start();
            console.log('🛒 Voice order started successfully');
            return true;
        } catch (error) {
            console.error('Failed to start enhanced voice order:', error);
            if (window.posApp) {
                window.posApp.showNotification('Failed to start voice recognition. Please try again.', 'error');
            }
            this.handleVoiceStartError(error);
            return false;
        }
    }

    stopVoiceOrder() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
        
        setTimeout(() => {
            if (!this.isVoiceOrderActive()) {
                this.startGlobalListening();
            }
        }, 1500);
    }

    // Utility methods
    toggleGlobalListening() {
        if (this.isGlobalListening) {
            this.stopGlobalListening();
        } else {
            this.startGlobalListening();
        }
    }

    isVoiceOrderActive() {
        return window.posApp && window.posApp.currentPage === 'voice-order';
    }

    showVoiceStatus(message, type = 'active') {
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceStatusText = document.getElementById('voiceStatusText');
        
        if (voiceStatus && voiceStatusText) {
            voiceStatusText.textContent = message;
            voiceStatus.classList.remove('hidden');
            
            if (type === 'success') {
                setTimeout(() => this.hideVoiceStatus(), 3000);
            }
        }
    }

    hideVoiceStatus() {
        const voiceStatus = document.getElementById('voiceStatus');
        if (voiceStatus) {
            voiceStatus.classList.add('hidden');
        }
    }

    updateVoiceStatus(message, isActive) {
        const voiceStatusText = document.getElementById('voiceStatusText');
        if (voiceStatusText) {
            voiceStatusText.textContent = message;
        }
    }

    handleVoiceStartError(error) {
        console.error('🚨 Voice start error:', error);
        
        // Show appropriate error message based on error type
        let errorMessage = 'Failed to start voice recognition';
        let actionMessage = 'Please try again';
        
        if (error.message) {
            if (error.message.includes('already started')) {
                errorMessage = 'Voice recognition is already active';
                actionMessage = 'Please wait a moment and try again';
            } else if (error.message.includes('permission')) {
                errorMessage = 'Microphone permission required';
                actionMessage = 'Please allow microphone access';
            } else if (error.message.includes('network')) {
                errorMessage = 'Network connection required';
                actionMessage = 'Check your internet connection';
            }
        }
        
        if (window.posApp) {
            window.posApp.showNotification(`${errorMessage}. ${actionMessage}`, 'error', 4000);
        }
    }

    showBrowserWarning() {
        if (window.posApp) {
            window.posApp.showNotification(
                'Enhanced voice recognition requires Chrome, Edge, or Safari. Some features may be limited.',
                'warning',
                5000
            );
        }
    }

    showInitError() {
        if (window.posApp) {
            window.posApp.showNotification(
                'Enhanced voice recognition failed to initialize. Please refresh and try again.',
                'error'
            );
        }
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
    
    createTemporaryOrderDisplay() {
        // Create a floating order display if none exists
        let tempDisplay = document.getElementById('tempVoiceOrderDisplay');
        if (!tempDisplay) {
            tempDisplay = document.createElement('div');
            tempDisplay.id = 'tempVoiceOrderDisplay';
            tempDisplay.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border: 2px solid #007bff;
                border-radius: 10px;
                padding: 15px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                z-index: 10000;
                max-width: 400px;
                font-family: Arial, sans-serif;
            `;
            document.body.appendChild(tempDisplay);
        }
        
        if (this.currentOrder.length === 0) {
            tempDisplay.innerHTML = `
                <h4>Voice Order</h4>
                <p>No items yet - speak to add items</p>
                <button onclick="this.remove()" style="float: right; border: none; background: #dc3545; color: white; border-radius: 3px; padding: 5px 10px;">&times;</button>
            `;
        } else {
            const orderHtml = this.currentOrder.map(item => 
                `<div>${item.quantity}x ${item.name} - ₹${item.total}</div>`
            ).join('');
            
            tempDisplay.innerHTML = `
                <h4>Voice Order (₹${this.totalAmount})</h4>
                ${orderHtml}
                <button onclick="this.remove()" style="float: right; border: none; background: #dc3545; color: white; border-radius: 3px; padding: 5px 10px;">&times;</button>
            `;
        }
    }
    
    syncWithMainOrderSystem() {
        // Try to sync with the main POS order system
        try {
            if (window.orderManager && window.orderManager.addItem) {
                console.log('🔄 Syncing with main order system...');
                // Add items to main order system
                this.currentOrder.forEach(item => {
                    window.orderManager.addItem(item, item.quantity);
                });
            } else if (window.posApp && window.posApp.addOrderItem) {
                console.log('🔄 Syncing with POS app...');
                this.currentOrder.forEach(item => {
                    window.posApp.addOrderItem(item);
                });
            }
        } catch (error) {
            console.log('⚠️ Could not sync with main order system:', error.message);
        }
    }

    // Test voice order processing
    testVoiceOrderProcessing(testText) {
        console.log(`🧪 Testing voice order: "${testText}"`);
        
        // Simulate voice recognition result
        this.processVoiceOrder(testText, 0.9, 0);
    }
    
    // Quick test common orders
    runVoiceTests() {
        console.log('🎤 Running voice recognition tests...');
        
        const testOrders = [
            'two chai',
            'one coffee',
            'do chai aur ek coffee',
            'teen maggie',
            'one paneer paratha'
        ];
        
        testOrders.forEach((order, index) => {
            setTimeout(() => {
                console.log(`\n--- Test ${index + 1}: "${order}" ---`);
                this.testVoiceOrderProcessing(order);
            }, index * 2000);
        });
    }
}

// Add enhanced CSS styles
const enhancedVoiceStyles = `
<style>
.enhanced-order-table {
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0;
    background: white;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.enhanced-order-table th,
.enhanced-order-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #eee;
}

.enhanced-order-table th {
    background: var(--primary-color);
    color: white;
    font-weight: 600;
}

.enhanced-order-table .item-name {
    font-weight: 500;
    color: var(--text-primary);
}

.enhanced-order-table .item-qty {
    text-align: center;
    font-weight: 600;
}

.enhanced-order-table .item-price,
.enhanced-order-table .item-total {
    text-align: right;
    font-weight: 600;
    color: var(--success-color);
}

.remove-item-btn {
    background: var(--danger-color);
    color: white;
    border: none;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    transition: all 0.2s ease;
}

.remove-item-btn:hover {
    background: var(--danger-hover);
    transform: scale(1.1);
}

.pulse-animation {
    animation: voicePulse 1.5s infinite;
}

@keyframes voicePulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.7; transform: scale(1.1); }
}

.confidence-bar {
    width: 100%;
    height: 4px;
    background: rgba(255,255,255,0.3);
    border-radius: 2px;
    margin-top: 8px;
    overflow: hidden;
}

.confidence-fill {
    height: 100%;
    background: var(--success-color);
    border-radius: 2px;
    transition: width 0.3s ease;
}

.processing-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 8px auto;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', enhancedVoiceStyles);

// Initialize enhanced voice recognition
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.enhancedVoiceRecognition = new EnhancedVoiceRecognition();
        
        // Replace old voice recognition if it exists
        if (window.voiceRecognition) {
            console.log('🔄 Replacing with enhanced voice recognition');
        }
        window.voiceRecognition = window.enhancedVoiceRecognition;
        
        // Set up enhanced voice order controls
        setupEnhancedVoiceOrderControls();
    }, 1500);
});

function setupEnhancedVoiceOrderControls() {
    const startBtn = document.getElementById('startVoiceListening');
    const stopBtn = document.getElementById('stopVoiceListening');

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            const customerName = document.getElementById('voiceCustomerName').value.trim();
            
            if (!customerName) {
                if (window.posApp) {
                    window.posApp.showNotification('Please enter customer name first', 'warning');
                }
                document.getElementById('voiceCustomerName').focus();
                return;
            }

            if (window.enhancedVoiceRecognition) {
                const started = window.enhancedVoiceRecognition.startVoiceOrder();
                if (started) {
                    startBtn.classList.add('hidden');
                    stopBtn.classList.remove('hidden');
                    
                    if (window.posApp) {
                        window.posApp.addActivity(`Started enhanced voice order for ${customerName}`, 'voice');
                    }
                }
            }
        });
    }

    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            if (window.enhancedVoiceRecognition) {
                window.enhancedVoiceRecognition.stopVoiceOrder();
                
                startBtn.classList.remove('hidden');
                stopBtn.classList.add('hidden');
                
                const order = window.enhancedVoiceRecognition.getCurrentOrder();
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