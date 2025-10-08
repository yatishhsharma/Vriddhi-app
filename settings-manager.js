/**
 * Settings Manager System
 * Handles app settings including theme, language, and POS-specific configurations
 */

class SettingsManager {
    constructor() {
        this.isInitialized = false;
        this.settings = {
            // Theme Settings
            theme: 'light', // 'light' or 'dark'
            
            // Language Settings
            language: 'en', // 'en' for English, 'hi' for Hindi
            
            // Business Settings
            businessName: 'VRIDDHI',
            businessTagline: 'हर आवाज़ से होगी वृद्धि',
            businessPhone: '',
            businessAddress: '',
            gstNumber: '',
            
            // Receipt Settings
            receiptWidth: '58mm', // '58mm' or '80mm'
            printLogo: true,
            printGST: false,
            receiptCopies: 1,
            
            // Currency Settings
            currency: 'INR',
            currencySymbol: '₹',
            decimalPlaces: 0,
            
            // Voice Recognition Settings
            voiceLanguage: 'hi-IN', // Hindi India
            voiceTimeout: 5000, // 5 seconds
            voiceActivationPhrase: 'HI POS',
            
            // Notification Settings
            showNotifications: true,
            soundEnabled: true,
            notificationDuration: 3000,
            
            // Data Settings
            autoBackup: true,
            backupFrequency: 'daily', // 'daily', 'weekly', 'monthly'
            dataRetentionDays: 365,
            
            // Google Drive Settings
            googleDriveEmail: '',
            googleDriveSync: false,
            autoGoogleBackup: false,
            googleBackupFrequency: 'daily',
            
            // UI Settings
            showAnimations: true,
            compactMode: false,
            showTutorial: true,
            
            // Security Settings
            enablePinLock: false,
            pinCode: '',
            autoLockTimeout: 0, // 0 = disabled
            
            // Analytics Settings
            trackUsage: true,
            shareAnonymousData: false,
        };
        
        this.translations = {
            en: {
                // Navigation
                'Dashboard': 'Dashboard',
                'Voice Order': 'Voice Order',
                'Manual Order': 'Manual Order',
                'Menu': 'Menu',
                'Customers': 'Customers',
                'Search Records': 'Search Records',
                'Export Data': 'Export Data',
                'Settings': 'Settings',
                'Admin Panel': 'Admin Panel',
                
                // Common Terms
                'Save': 'Save',
                'Cancel': 'Cancel',
                'Delete': 'Delete',
                'Edit': 'Edit',
                'Add': 'Add',
                'Search': 'Search',
                'Filter': 'Filter',
                'Export': 'Export',
                'Print': 'Print',
                'Total': 'Total',
                'Amount': 'Amount',
                'Balance': 'Balance',
                'Customer': 'Customer',
                'Product': 'Product',
                'Order': 'Order',
                'Date': 'Date',
                'Time': 'Time',
                'Status': 'Status',
                'Name': 'Name',
                'Phone': 'Phone',
                'Address': 'Address',
                'Description': 'Description',
                'Category': 'Category',
                'Price': 'Price',
                'Quantity': 'Quantity',
                
                // Settings
                'General Settings': 'General Settings',
                'Theme Settings': 'Theme Settings',
                'Language Settings': 'Language Settings',
                'Business Settings': 'Business Settings',
                'Receipt Settings': 'Receipt Settings',
                'Voice Settings': 'Voice Settings',
                'Data & Security': 'Data & Security',
                
                // Messages
                'Settings saved successfully': 'Settings saved successfully',
                'Failed to save settings': 'Failed to save settings',
                'Theme changed successfully': 'Theme changed successfully',
                'Language changed successfully': 'Language changed successfully',
                'Settings reset to default': 'Settings reset to default',
                
                // Business
                'Business Name': 'Business Name',
                'Business Phone': 'Business Phone',
                'Business Address': 'Business Address',
                'GST Number': 'GST Number',
                'Receipt Width': 'Receipt Width',
                'Print Logo': 'Print Logo',
                'Print GST': 'Print GST',
                'Number of Copies': 'Number of Copies',
                
                // Theme
                'Light Theme': 'Light Theme',
                'Dark Theme': 'Dark Theme',
                'Enable Dark Mode': 'Enable Dark Mode',
                'System Theme': 'Follow System Theme',
                
                // Language
                'Select Language': 'Select Language',
                'English': 'English',
                'Hindi': 'हिन्दी',
                'Change Language': 'Change Language',
                
                // Voice
                'Voice Language': 'Voice Language',
                'Voice Timeout': 'Voice Timeout (seconds)',
                'Activation Phrase': 'Activation Phrase',
                
                // Data
                'Auto Backup': 'Auto Backup',
                'Backup Frequency': 'Backup Frequency',
                'Data Retention': 'Data Retention (days)',
                'Export All Data': 'Export All Data',
                'Import Data': 'Import Data',
                
                // Security
                'PIN Lock': 'PIN Lock',
                'Set PIN Code': 'Set PIN Code',
                'Auto Lock': 'Auto Lock (minutes)',
                'Reset All Settings': 'Reset All Settings',
                'days': 'days',
                'Are you sure you want to reset all settings?': 'Are you sure you want to reset all settings?',
                'Configure your POS system settings': 'Configure your POS system settings'
            },
            hi: {
                // Navigation
                'Dashboard': 'डैशबोर्ड',
                'Voice Order': 'वॉयस ऑर्डर',
                'Manual Order': 'मैनुअल ऑर्डर',
                'Menu': 'मेन्यू',
                'Customers': 'ग्राहक',
                'Search Records': 'रिकॉर्ड खोजें',
                'Export Data': 'डेटा एक्सपोर्ट',
                'Settings': 'सेटिंग्स',
                'Admin Panel': 'एडमिन पैनल',
                
                // Common Terms
                'Save': 'सेव करें',
                'Cancel': 'रद्द करें',
                'Delete': 'मिटाएं',
                'Edit': 'संपादित करें',
                'Add': 'जोड़ें',
                'Search': 'खोजें',
                'Filter': 'फिल्टर',
                'Export': 'एक्सपोर्ट',
                'Print': 'प्रिंट',
                'Total': 'कुल',
                'Amount': 'राशि',
                'Balance': 'बैलेंस',
                'Customer': 'ग्राहक',
                'Product': 'उत्पाद',
                'Order': 'ऑर्डर',
                'Date': 'तारीख',
                'Time': 'समय',
                'Status': 'स्थिति',
                'Name': 'नाम',
                'Phone': 'फोन',
                'Address': 'पता',
                'Description': 'विवरण',
                'Category': 'श्रेणी',
                'Price': 'मूल्य',
                'Quantity': 'मात्रा',
                
                // Settings
                'General Settings': 'सामान्य सेटिंग्स',
                'Theme Settings': 'थीम सेटिंग्स',
                'Language Settings': 'भाषा सेटिंग्स',
                'Business Settings': 'व्यवसाय सेटिंग्स',
                'Receipt Settings': 'रसीद सेटिंग्स',
                'Voice Settings': 'वॉयस सेटिंग्स',
                'Data & Security': 'डेटा और सुरक्षा',
                
                // Messages
                'Settings saved successfully': 'सेटिंग्स सफलतापूर्वक सेव हो गईं',
                'Failed to save settings': 'सेटिंग्स सेव करने में असफल',
                'Theme changed successfully': 'थीम सफलतापूर्वक बदल गई',
                'Language changed successfully': 'भाषा सफलतापूर्वक बदल गई',
                'Settings reset to default': 'सेटिंग्स डिफ़ॉल्ट पर रीसेट हो गईं',
                
                // Business
                'Business Name': 'व्यवसाय का नाम',
                'Business Phone': 'व्यवसाय का फोन',
                'Business Address': 'व्यवसाय का पता',
                'GST Number': 'जीएसटी नंबर',
                'Receipt Width': 'रसीद की चौड़ाई',
                'Print Logo': 'लोगो प्रिंट करें',
                'Print GST': 'जीएसटी प्रिंट करें',
                'Number of Copies': 'कॉपी की संख्या',
                
                // Theme
                'Light Theme': 'लाइट थीम',
                'Dark Theme': 'डार्क थीम',
                'Enable Dark Mode': 'डार्क मोड सक्षम करें',
                'System Theme': 'सिस्टम थीम का पालन करें',
                
                // Language
                'Select Language': 'भाषा चुनें',
                'English': 'English',
                'Hindi': 'हिन्दी',
                'Change Language': 'भाषा बदलें',
                
                // Voice
                'Voice Language': 'वॉयस भाषा',
                'Voice Timeout': 'वॉयस टाइमआउट (सेकंड)',
                'Activation Phrase': 'एक्टिवेशन वाक्य',
                
                // Data
                'Auto Backup': 'ऑटो बैकअप',
                'Backup Frequency': 'बैकअप आवृत्ति',
                'Data Retention': 'डेटा रिटेंशन (दिन)',
                'Export All Data': 'सभी डेटा एक्सपोर्ट करें',
                'Import Data': 'डेटा इंपोर्ट करें',
                
                // Security
                'PIN Lock': 'PIN लॉक',
                'Set PIN Code': 'PIN कोड सेट करें',
                'Auto Lock': 'ऑटो लॉक (मिनट)',
                'Reset All Settings': 'सभी सेटिंग्स रीसेट करें',
                'days': 'दिन',
                'Are you sure you want to reset all settings?': 'क्या आप वाकई सभी सेटिंग्स रीसेट करना चाहते हैं?'
            }
        };
        
        this.isInitialized = false;
        this.loadSettings();
    }
    
    /**
     * Initialize Settings System
     */
    initializeSettingsSystem() {
        if (this.isInitialized) return;
        
        this.loadSettings();
        this.setupEventListeners();
        this.renderSettingsPanel();
        this.applyCurrentSettings();
        this.isInitialized = true;
        console.log('Settings Manager initialized');
    }
    
    /**
     * Load settings from data manager or localStorage
     */
    loadSettings() {
        try {
            let savedSettings = null;
            
            if (window.dataManager) {
                savedSettings = window.dataManager.getSettings();
            } else {
                // Fallback to localStorage
                const localSettings = localStorage.getItem('pos_settings');
                if (localSettings) {
                    savedSettings = JSON.parse(localSettings);
                }
            }
            
            if (savedSettings) {
                this.settings = { ...this.settings, ...savedSettings };
            }
        } catch (error) {
            console.warn('Failed to load settings:', error);
        }
    }
    
    /**
     * Save settings using data manager
     */
    saveSettings() {
        try {
            if (window.dataManager) {
                window.dataManager.updateSettings(this.settings);
            } else {
                // Fallback to localStorage if data manager not available
                localStorage.setItem('pos_settings', JSON.stringify(this.settings));
            }
            this.showNotification(this.t('Settings saved successfully'), 'success');
            return true;
        } catch (error) {
            console.error('Failed to save settings:', error);
            this.showNotification(this.t('Failed to save settings'), 'error');
            return false;
        }
    }
    
    /**
     * Translation helper
     */
    t(key) {
        return this.translations[this.settings.language]?.[key] || key;
    }
    
    /**
     * Setup event listeners for settings
     */
    setupEventListeners() {
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('change', (e) => {
                this.changeTheme(e.target.checked ? 'dark' : 'light');
            });
        }
        
        // Language change
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.changeLanguage(e.target.value);
            });
        }
        
        // Settings form submission
        const settingsForm = document.getElementById('settingsForm');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettingsFromForm();
            });
        }
        
        // Reset settings
        const resetBtn = document.getElementById('resetSettingsBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetSettings();
            });
        }
    }
    
    /**
     * Change theme
     */
    changeTheme(theme) {
        this.settings.theme = theme;
        this.applyTheme();
        this.saveSettings();
        this.showNotification(this.t('Theme changed successfully'), 'success');
    }
    
    /**
     * Apply current theme
     */
    applyTheme() {
        const body = document.body;
        const html = document.documentElement;
        const isDark = this.settings.theme === 'dark';
        
        if (isDark) {
            body.classList.add('dark-theme');
            html.setAttribute('data-theme', 'dark');
        } else {
            body.classList.remove('dark-theme');
            html.setAttribute('data-theme', 'light');
        }
        
        // Update toggle state
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.checked = isDark;
        }
    }
    
    /**
     * Change language
     */
    changeLanguage(language) {
        this.settings.language = language;
        this.updateUILanguage();
        this.saveSettings();
        this.showNotification(this.t('Language changed successfully'), 'success');
    }
    
    /**
     * Update UI with current language
     */
    updateUILanguage() {
        // Update all translatable elements
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            element.textContent = this.t(key);
        });
        
        // Update placeholders
        document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            element.placeholder = this.t(key);
        });
        
        // Update language selector
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = this.settings.language;
        }
    }
    
    /**
     * Apply all current settings
     */
    applyCurrentSettings() {
        this.applyTheme();
        this.updateUILanguage();
        this.updateBusinessInfo();
        this.updateVoiceSettings();
    }
    
    /**
     * Update business information in thermal print system
     */
    updateBusinessInfo() {
        if (window.thermalPrint) {
            window.thermalPrint.businessName = this.settings.businessName;
            window.thermalPrint.businessTagline = this.settings.businessTagline;
        }
    }
    
    /**
     * Update voice recognition settings
     */
    updateVoiceSettings() {
        if (window.voiceRecognition) {
            // Update voice settings if voice system exists
            // This would integrate with your existing voice system
        }
    }
    
    /**
     * Render settings panel
     */
    renderSettingsPanel() {
        const settingsContainer = document.getElementById('settingsContainer');
        if (!settingsContainer) return;
        
        settingsContainer.innerHTML = this.generateSettingsHTML();
        this.populateSettingsForm();
    }
    
    /**
     * Generate settings HTML
     */
    generateSettingsHTML() {
        return `
            <div class="settings-panel">
                <!-- Theme Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-palette"></i>
                        <h3 data-translate="Theme Settings">${this.t('Theme Settings')}</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Enable Dark Mode">${this.t('Enable Dark Mode')}</span>
                            <small>Better for low-light environments</small>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="themeToggle">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
                
                <!-- Language Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-language"></i>
                        <h3 data-translate="Language Settings">${this.t('Language Settings')}</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Select Language">${this.t('Select Language')}</span>
                            <small>Choose your preferred language</small>
                        </div>
                        <div class="setting-control">
                            <select id="languageSelect" class="form-select">
                                <option value="en" data-translate="English">${this.t('English')}</option>
                                <option value="hi" data-translate="Hindi">${this.t('Hindi')}</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Business Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-store"></i>
                        <h3 data-translate="Business Settings">${this.t('Business Settings')}</h3>
                    </div>
                    <form id="settingsForm">
                        <div class="setting-item">
                            <label data-translate="Business Name">${this.t('Business Name')}</label>
                            <input type="text" id="businessName" class="form-input" value="${this.settings.businessName}">
                        </div>
                        <div class="setting-item">
                            <label data-translate="Business Phone">${this.t('Business Phone')}</label>
                            <input type="text" id="businessPhone" class="form-input" value="${this.settings.businessPhone}">
                        </div>
                        <div class="setting-item">
                            <label data-translate="Business Address">${this.t('Business Address')}</label>
                            <textarea id="businessAddress" class="form-input" rows="3">${this.settings.businessAddress}</textarea>
                        </div>
                        <div class="setting-item">
                            <label data-translate="GST Number">${this.t('GST Number')}</label>
                            <input type="text" id="gstNumber" class="form-input" value="${this.settings.gstNumber}">
                        </div>
                    </form>
                </div>
                
                <!-- Receipt Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-receipt"></i>
                        <h3 data-translate="Receipt Settings">${this.t('Receipt Settings')}</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Receipt Width">${this.t('Receipt Width')}</span>
                        </div>
                        <div class="setting-control">
                            <select id="receiptWidth" class="form-select">
                                <option value="58mm">58mm</option>
                                <option value="80mm">80mm</option>
                            </select>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Print Logo">${this.t('Print Logo')}</span>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="printLogo">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Print GST">${this.t('Print GST')}</span>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="printGST">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Number of Copies">${this.t('Number of Copies')}</span>
                        </div>
                        <div class="setting-control">
                            <input type="number" id="receiptCopies" class="form-input" min="1" max="3" value="${this.settings.receiptCopies}">
                        </div>
                    </div>
                </div>
                
                <!-- Voice Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-microphone"></i>
                        <h3 data-translate="Voice Settings">${this.t('Voice Settings')}</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Voice Language">${this.t('Voice Language')}</span>
                        </div>
                        <div class="setting-control">
                            <select id="voiceLanguage" class="form-select">
                                <option value="hi-IN">हिन्दी (भारत)</option>
                                <option value="en-IN">English (India)</option>
                            </select>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Activation Phrase">${this.t('Activation Phrase')}</span>
                        </div>
                        <div class="setting-control">
                            <input type="text" id="voiceActivationPhrase" class="form-input" value="${this.settings.voiceActivationPhrase}">
                        </div>
                    </div>
                </div>
                
                <!-- Google Drive Settings -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fab fa-google-drive"></i>
                        <h3>Google Drive Backup</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span>Email for Google Drive Sync</span>
                            <small>Enter your Gmail address for automatic data backup</small>
                        </div>
                        <div class="setting-control">
                            <input type="email" id="googleDriveEmail" class="form-input" value="${this.settings.googleDriveEmail}" placeholder="your-email@gmail.com">
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span>Enable Google Drive Sync</span>
                            <small>Automatically backup your data to Google Drive</small>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="googleDriveSync">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span>Auto Google Backup</span>
                            <small>Automatically backup daily</small>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="autoGoogleBackup">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span>Google Backup Actions</span>
                        </div>
                        <div class="setting-control">
                            <button type="button" class="btn btn-primary" id="testGoogleDriveBtn">
                                <i class="fab fa-google-drive"></i> Test Connection
                            </button>
                            <button type="button" class="btn btn-success" id="backupToGoogleDriveBtn">
                                <i class="fas fa-cloud-upload-alt"></i> Backup Now
                            </button>
                            <button type="button" class="btn btn-info" id="restoreFromGoogleDriveBtn">
                                <i class="fas fa-cloud-download-alt"></i> Restore Data
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Data & Security -->
                <div class="settings-section">
                    <div class="section-header">
                        <i class="fas fa-shield-alt"></i>
                        <h3 data-translate="Data & Security">${this.t('Data & Security')}</h3>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Auto Backup">${this.t('Auto Backup')}</span>
                        </div>
                        <div class="setting-control">
                            <label class="toggle-switch">
                                <input type="checkbox" id="autoBackup">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span data-translate="Data Retention">${this.t('Data Retention')} (${this.t('days')})</span>
                        </div>
                        <div class="setting-control">
                            <input type="number" id="dataRetentionDays" class="form-input" min="30" max="1095" value="${this.settings.dataRetentionDays}">
                        </div>
                    </div>
                    <div class="setting-item">
                        <div class="setting-label">
                            <span>Data Export/Import</span>
                        </div>
                        <div class="setting-control">
                            <button type="button" class="btn btn-secondary" id="exportDataBtn">
                                <i class="fas fa-download"></i> Export All Data
                            </button>
                            <button type="button" class="btn btn-warning" id="importDataBtn">
                                <i class="fas fa-upload"></i> Import Data
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="settings-actions">
                    <button type="button" class="btn btn-success" onclick="settingsManager.saveSettingsFromForm()">
                        <i class="fas fa-save"></i>
                        <span data-translate="Save">${this.t('Save')}</span>
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="settingsManager.exportSettings()">
                        <i class="fas fa-download"></i>
                        <span data-translate="Export">${this.t('Export')}</span>
                    </button>
                    <button type="button" class="btn btn-danger" id="resetSettingsBtn">
                        <i class="fas fa-redo"></i>
                        <span data-translate="Reset All Settings">${this.t('Reset All Settings')}</span>
                    </button>
                </div>
            </div>
        `;
    }
    
    /**
     * Setup event listeners for Google Drive and data management
     */
    setupGoogleDriveListeners() {
        // Google Drive email input
        const googleDriveEmail = document.getElementById('googleDriveEmail');
        if (googleDriveEmail) {
            googleDriveEmail.addEventListener('input', (e) => {
                this.settings.googleDriveEmail = e.target.value;
                this.saveSettings();
            });
        }
        
        // Google Drive sync toggle
        const googleDriveSync = document.getElementById('googleDriveSync');
        if (googleDriveSync) {
            googleDriveSync.addEventListener('change', (e) => {
                this.settings.googleDriveSync = e.target.checked;
                this.saveSettings();
            });
        }
        
        // Auto Google backup toggle
        const autoGoogleBackup = document.getElementById('autoGoogleBackup');
        if (autoGoogleBackup) {
            autoGoogleBackup.addEventListener('change', (e) => {
                this.settings.autoGoogleBackup = e.target.checked;
                this.saveSettings();
            });
        }
        
        // Google Drive action buttons
        const testGoogleDriveBtn = document.getElementById('testGoogleDriveBtn');
        if (testGoogleDriveBtn) {
            testGoogleDriveBtn.addEventListener('click', () => {
                this.testGoogleDriveConnection();
            });
        }
        
        const backupToGoogleDriveBtn = document.getElementById('backupToGoogleDriveBtn');
        if (backupToGoogleDriveBtn) {
            backupToGoogleDriveBtn.addEventListener('click', () => {
                this.backupToGoogleDrive();
            });
        }
        
        const restoreFromGoogleDriveBtn = document.getElementById('restoreFromGoogleDriveBtn');
        if (restoreFromGoogleDriveBtn) {
            restoreFromGoogleDriveBtn.addEventListener('click', () => {
                this.restoreFromGoogleDrive();
            });
        }
        
        // Data export/import buttons
        const exportDataBtn = document.getElementById('exportDataBtn');
        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', () => {
                this.exportAllData();
            });
        }
        
        const importDataBtn = document.getElementById('importDataBtn');
        if (importDataBtn) {
            importDataBtn.addEventListener('click', () => {
                this.importData();
            });
        }
    }
    
    /**
     * Populate settings form with current values
     */
    populateSettingsForm() {
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) themeToggle.checked = this.settings.theme === 'dark';
        
        // Language select
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) languageSelect.value = this.settings.language;
        
        // Business settings
        const businessFields = ['businessName', 'businessPhone', 'businessAddress', 'gstNumber'];
        businessFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) element.value = this.settings[field];
        });
        
        // Receipt settings
        const receiptWidth = document.getElementById('receiptWidth');
        if (receiptWidth) receiptWidth.value = this.settings.receiptWidth;
        
        const printLogo = document.getElementById('printLogo');
        if (printLogo) printLogo.checked = this.settings.printLogo;
        
        const printGST = document.getElementById('printGST');
        if (printGST) printGST.checked = this.settings.printGST;
        
        const receiptCopies = document.getElementById('receiptCopies');
        if (receiptCopies) receiptCopies.value = this.settings.receiptCopies;
        
        // Voice settings
        const voiceLanguage = document.getElementById('voiceLanguage');
        if (voiceLanguage) voiceLanguage.value = this.settings.voiceLanguage;
        
        const voiceActivationPhrase = document.getElementById('voiceActivationPhrase');
        if (voiceActivationPhrase) voiceActivationPhrase.value = this.settings.voiceActivationPhrase;
        
        // Data settings
        const autoBackup = document.getElementById('autoBackup');
        if (autoBackup) autoBackup.checked = this.settings.autoBackup;
        
        const dataRetentionDays = document.getElementById('dataRetentionDays');
        if (dataRetentionDays) dataRetentionDays.value = this.settings.dataRetentionDays;
        
        // Google Drive settings
        const googleDriveEmail = document.getElementById('googleDriveEmail');
        if (googleDriveEmail) googleDriveEmail.value = this.settings.googleDriveEmail || '';
        
        const googleDriveSync = document.getElementById('googleDriveSync');
        if (googleDriveSync) googleDriveSync.checked = this.settings.googleDriveSync || false;
        
        const autoGoogleBackup = document.getElementById('autoGoogleBackup');
        if (autoGoogleBackup) autoGoogleBackup.checked = this.settings.autoGoogleBackup || false;
        
        // Set up Google Drive listeners after populating
        this.setupGoogleDriveListeners();
    }
    
    /**
     * Save settings from form
     */
    saveSettingsFromForm() {
        try {
            // Get all form values
            const businessName = document.getElementById('businessName')?.value || this.settings.businessName;
            const businessPhone = document.getElementById('businessPhone')?.value || this.settings.businessPhone;
            const businessAddress = document.getElementById('businessAddress')?.value || this.settings.businessAddress;
            const gstNumber = document.getElementById('gstNumber')?.value || this.settings.gstNumber;
            const receiptWidth = document.getElementById('receiptWidth')?.value || this.settings.receiptWidth;
            const printLogo = document.getElementById('printLogo')?.checked ?? this.settings.printLogo;
            const printGST = document.getElementById('printGST')?.checked ?? this.settings.printGST;
            const receiptCopies = parseInt(document.getElementById('receiptCopies')?.value) || this.settings.receiptCopies;
            const voiceLanguage = document.getElementById('voiceLanguage')?.value || this.settings.voiceLanguage;
            const voiceActivationPhrase = document.getElementById('voiceActivationPhrase')?.value || this.settings.voiceActivationPhrase;
            const autoBackup = document.getElementById('autoBackup')?.checked ?? this.settings.autoBackup;
            const dataRetentionDays = parseInt(document.getElementById('dataRetentionDays')?.value) || this.settings.dataRetentionDays;
            
            // Update settings
            this.settings = {
                ...this.settings,
                businessName,
                businessPhone,
                businessAddress,
                gstNumber,
                receiptWidth,
                printLogo,
                printGST,
                receiptCopies,
                voiceLanguage,
                voiceActivationPhrase,
                autoBackup,
                dataRetentionDays
            };
            
            // Save and apply
            this.saveSettings();
            this.applyCurrentSettings();
            
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showNotification(this.t('Failed to save settings'), 'error');
        }
    }
    
    /**
     * Reset settings to default
     */
    resetSettings() {
        if (confirm(this.t('Are you sure you want to reset all settings?'))) {
            // Reset to default settings
            const defaultSettings = new SettingsManager().settings;
            this.settings = { ...defaultSettings };
            
            this.saveSettings();
            this.renderSettingsPanel();
            this.applyCurrentSettings();
            
            this.showNotification(this.t('Settings reset to default'), 'success');
        }
    }
    
    /**
     * Export settings as JSON
     */
    exportSettings() {
        try {
            const settingsData = {
                settings: this.settings,
                exported: new Date().toISOString(),
                version: '1.0'
            };
            
            const blob = new Blob([JSON.stringify(settingsData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `vriddhi_settings_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            
            this.showNotification('Settings exported successfully', 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification('Failed to export settings', 'error');
        }
    }
    
    /**
     * Get setting value
     */
    getSetting(key) {
        return this.settings[key];
    }
    
    /**
     * Set setting value
     */
    setSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
    }
    
    /**
     * Test Google Drive connection
     */
    async testGoogleDriveConnection() {
        if (!this.settings.googleDriveEmail) {
            this.showNotification('Please enter your Gmail address first', 'warning');
            return;
        }
        
        this.showNotification('Testing Google Drive connection...', 'info');
        
        try {
            if (window.googleDriveSync) {
                await window.googleDriveSync.authenticate();
                this.showNotification('Google Drive connection successful!', 'success');
            } else {
                this.showNotification('Google Drive sync not available', 'error');
            }
        } catch (error) {
            console.error('Google Drive test failed:', error);
            this.showNotification('Google Drive connection failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Backup to Google Drive
     */
    async backupToGoogleDrive() {
        if (!this.settings.googleDriveEmail) {
            this.showNotification('Please enter your Gmail address first', 'warning');
            return;
        }
        
        this.showNotification('Starting backup to Google Drive...', 'info');
        
        try {
            if (window.googleDriveSync) {
                const result = await window.googleDriveSync.backupData('Manual backup');
                if (result.success) {
                    this.showNotification('Backup to Google Drive completed successfully!', 'success');
                } else {
                    this.showNotification('Backup failed: ' + result.error, 'error');
                }
            } else {
                this.showNotification('Google Drive sync not available', 'error');
            }
        } catch (error) {
            console.error('Google Drive backup failed:', error);
            this.showNotification('Backup failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Restore from Google Drive
     */
    async restoreFromGoogleDrive() {
        if (!this.settings.googleDriveEmail) {
            this.showNotification('Please enter your Gmail address first', 'warning');
            return;
        }
        
        if (!confirm('This will replace all current data with backup data. Are you sure?')) {
            return;
        }
        
        this.showNotification('Fetching backup list from Google Drive...', 'info');
        
        try {
            if (window.googleDriveSync) {
                const backups = await window.googleDriveSync.listBackups();
                if (backups.length === 0) {
                    this.showNotification('No backups found on Google Drive', 'warning');
                    return;
                }
                
                // Use the most recent backup
                const latestBackup = backups[0];
                const result = await window.googleDriveSync.restoreFromBackup(latestBackup.id);
                
                if (result.success) {
                    this.showNotification('Data restored successfully from Google Drive!', 'success');
                    setTimeout(() => location.reload(), 2000);
                } else {
                    this.showNotification('Restore failed: ' + result.error, 'error');
                }
            } else {
                this.showNotification('Google Drive sync not available', 'error');
            }
        } catch (error) {
            console.error('Google Drive restore failed:', error);
            this.showNotification('Restore failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Export all data to file
     */
    exportAllData() {
        try {
            let allData = {};
            
            if (window.dataManager) {
                allData = window.dataManager.exportAllData();
            } else {
                // Fallback: get data from localStorage
                const keys = ['customers', 'orders', 'balances', 'payments', 'bills', 'settings'];
                keys.forEach(key => {
                    const data = localStorage.getItem('vriddhi_pos_' + key);
                    if (data) {
                        allData[key] = JSON.parse(data);
                    }
                });
                allData.exportDate = new Date().toISOString();
            }
            
            const dataBlob = JSON.stringify(allData, null, 2);
            const blob = new Blob([dataBlob], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `vriddhi_pos_backup_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification('Data exported successfully!', 'success');
        } catch (error) {
            console.error('Export failed:', error);
            this.showNotification('Export failed: ' + error.message, 'error');
        }
    }
    
    /**
     * Import data from file
     */
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importData = JSON.parse(e.target.result);
                    
                    if (confirm('This will replace all current data. Are you sure?')) {
                        if (window.dataManager) {
                            const success = window.dataManager.importData(importData);
                            if (success) {
                                this.showNotification('Data imported successfully!', 'success');
                                setTimeout(() => location.reload(), 2000);
                            } else {
                                this.showNotification('Import failed', 'error');
                            }
                        } else {
                            // Fallback: set data to localStorage
                            Object.keys(importData).forEach(key => {
                                if (key !== 'exportDate') {
                                    localStorage.setItem('vriddhi_pos_' + key, JSON.stringify(importData[key]));
                                }
                            });
                            this.showNotification('Data imported successfully!', 'success');
                            setTimeout(() => location.reload(), 2000);
                        }
                    }
                } catch (error) {
                    console.error('Import failed:', error);
                    this.showNotification('Invalid file format', 'error');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }
    
    /**
     * Show notification
     */
    showNotification(message, type = 'info') {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            // Fallback notification system
            const notification = document.createElement('div');
            notification.className = `notification notification-${type} show`;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
                color: white;
                padding: 12px 20px;
                border-radius: 6px;
                z-index: 10000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                max-width: 400px;
                font-size: 14px;
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 4000);
        }
    }
}

// Global functions for HTML onclick handlers
function toggleTheme() {
    if (window.settingsManager) {
        const currentTheme = window.settingsManager.getSetting('theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        window.settingsManager.changeTheme(newTheme);
        
        // Update icon in header
        const themeIcon = document.getElementById('themeIcon');
        if (themeIcon) {
            themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
}

function toggleLanguage() {
    if (window.settingsManager) {
        const currentLang = window.settingsManager.getSetting('language');
        const newLang = currentLang === 'en' ? 'hi' : 'en';
        window.settingsManager.changeLanguage(newLang);
        
        // Update language text in header
        const languageText = document.getElementById('languageText');
        if (languageText) {
            languageText.textContent = newLang === 'hi' ? 'English' : 'हिन्दी';
        }
    }
}

function changeLanguage(language) {
    if (window.settingsManager) {
        window.settingsManager.changeLanguage(language);
    }
}

function saveSettings() {
    if (window.settingsManager) {
        window.settingsManager.saveSettingsFromForm();
    }
}

function resetSettings() {
    if (window.settingsManager) {
        window.settingsManager.resetSettings();
    }
}

function exportSettings() {
    if (window.settingsManager) {
        window.settingsManager.exportSettings();
    }
}

// Initialize settings manager
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
    // Load and apply theme immediately
    window.settingsManager.loadSettings();
    window.settingsManager.applyCurrentSettings();
});
    // Apply settings immediately on page load
    setTimeout(() => {
        if (window.settingsManager) {
            window.settingsManager.applyCurrentSettings();
            
            // Update header buttons
            const themeIcon = document.getElementById('themeIcon');
            const languageText = document.getElementById('languageText');
            
            if (themeIcon) {
                themeIcon.className = window.settingsManager.getSetting('theme') === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
            
            if (languageText) {
                const currentLang = window.settingsManager.getSetting('language');
                languageText.textContent = currentLang === 'hi' ? 'English' : 'हिन्दी';
            }
        }
    }, 100);
});
