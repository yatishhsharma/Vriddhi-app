/**
 * Google Drive Integration System
 * Handles backup and restoration of POS data to Google Drive
 */

class GoogleDriveSync {
    constructor() {
        this.isInitialized = false;
        this.accessToken = null;
        this.folderName = 'Vriddhi_POS_Backups';
        this.folderId = null;
        this.init();
    }

    async init() {
        try {
            // Load Google APIs
            await this.loadGoogleApis();
            console.log('Google Drive sync initialized');
            this.isInitialized = true;
        } catch (error) {
            console.error('Failed to initialize Google Drive sync:', error);
        }
    }

    loadGoogleApis() {
        return new Promise((resolve, reject) => {
            // Check if Google APIs are already loaded
            if (window.gapi) {
                resolve();
                return;
            }

            // Load Google APIs script
            const script = document.createElement('script');
            script.src = 'https://apis.google.com/js/api.js';
            script.onload = () => {
                window.gapi.load('auth2:client:drive', {
                    callback: resolve,
                    onerror: reject
                });
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async authenticate() {
        if (!this.isInitialized) {
            throw new Error('Google Drive sync not initialized');
        }

        const settings = window.dataManager.getSettings();
        if (!settings.email) {
            throw new Error('Email not configured. Please set your email in settings.');
        }

        try {
            // Initialize the API client
            await window.gapi.client.init({
                apiKey: 'YOUR_API_KEY_HERE', // You'll need to get this from Google Cloud Console
                clientId: 'YOUR_CLIENT_ID_HERE', // You'll need to get this from Google Cloud Console
                discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
                scope: 'https://www.googleapis.com/auth/drive.file'
            });

            // Sign in the user
            const authInstance = window.gapi.auth2.getAuthInstance();
            const user = await authInstance.signIn();
            
            this.accessToken = user.getAuthResponse().access_token;
            console.log('Successfully authenticated with Google Drive');
            
            // Create backup folder if it doesn't exist
            await this.ensureBackupFolder();
            
            return true;
        } catch (error) {
            console.error('Authentication failed:', error);
            throw error;
        }
    }

    async ensureBackupFolder() {
        try {
            // Search for existing backup folder
            const response = await window.gapi.client.drive.files.list({
                q: `name='${this.folderName}' and mimeType='application/vnd.google-apps.folder'`,
                spaces: 'drive'
            });

            if (response.result.files.length > 0) {
                this.folderId = response.result.files[0].id;
                console.log('Found existing backup folder:', this.folderId);
            } else {
                // Create new backup folder
                const folderResponse = await window.gapi.client.drive.files.create({
                    resource: {
                        name: this.folderName,
                        mimeType: 'application/vnd.google-apps.folder'
                    }
                });
                
                this.folderId = folderResponse.result.id;
                console.log('Created new backup folder:', this.folderId);
            }
        } catch (error) {
            console.error('Error managing backup folder:', error);
            throw error;
        }
    }

    async backupData(description = 'Auto backup') {
        if (!this.accessToken) {
            await this.authenticate();
        }

        try {
            // Get all data from data manager
            const allData = window.dataManager.exportAllData();
            const dataBlob = JSON.stringify(allData, null, 2);
            
            // Create filename with timestamp
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `vriddhi_pos_backup_${timestamp}.json`;
            
            // Upload to Google Drive
            const metadata = {
                name: filename,
                parents: [this.folderId],
                description: `${description} - ${new Date().toLocaleString()}`
            };

            const form = new FormData();
            form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            form.append('file', new Blob([dataBlob], { type: 'application/json' }));

            const uploadResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`
                },
                body: form
            });

            if (uploadResponse.ok) {
                const result = await uploadResponse.json();
                console.log('Backup uploaded successfully:', result);
                return {
                    success: true,
                    fileId: result.id,
                    filename: filename,
                    size: dataBlob.length
                };
            } else {
                throw new Error(`Upload failed: ${uploadResponse.statusText}`);
            }
        } catch (error) {
            console.error('Backup failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async listBackups() {
        if (!this.accessToken) {
            await this.authenticate();
        }

        try {
            const response = await window.gapi.client.drive.files.list({
                q: `parents in '${this.folderId}' and name contains 'vriddhi_pos_backup'`,
                orderBy: 'createdTime desc',
                fields: 'files(id,name,size,createdTime,description)'
            });

            return response.result.files.map(file => ({
                id: file.id,
                name: file.name,
                size: parseInt(file.size),
                createdAt: new Date(file.createdTime),
                description: file.description || 'No description'
            }));
        } catch (error) {
            console.error('Failed to list backups:', error);
            return [];
        }
    }

    async restoreFromBackup(fileId) {
        if (!this.accessToken) {
            await this.authenticate();
        }

        try {
            // Download backup file
            const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`
                }
            });

            if (!response.ok) {
                throw new Error(`Download failed: ${response.statusText}`);
            }

            const backupData = await response.json();
            
            // Import data using data manager
            const success = window.dataManager.importData(backupData);
            
            if (success) {
                console.log('Data restored successfully from backup');
                return { success: true };
            } else {
                throw new Error('Failed to import backup data');
            }
        } catch (error) {
            console.error('Restore failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async deleteBackup(fileId) {
        if (!this.accessToken) {
            await this.authenticate();
        }

        try {
            await window.gapi.client.drive.files.delete({
                fileId: fileId
            });
            
            console.log('Backup deleted successfully');
            return { success: true };
        } catch (error) {
            console.error('Failed to delete backup:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Auto backup functionality
    setupAutoBackup(intervalHours = 24) {
        const settings = window.dataManager.getSettings();
        if (!settings.driveSync || !settings.email) {
            console.log('Auto backup disabled - Drive sync not configured');
            return;
        }

        const intervalMs = intervalHours * 60 * 60 * 1000; // Convert hours to milliseconds
        
        setInterval(async () => {
            try {
                console.log('Starting auto backup...');
                const result = await this.backupData('Auto backup');
                if (result.success) {
                    console.log('Auto backup completed successfully');
                } else {
                    console.error('Auto backup failed:', result.error);
                }
            } catch (error) {
                console.error('Auto backup error:', error);
            }
        }, intervalMs);

        console.log(`Auto backup set up to run every ${intervalHours} hours`);
    }

    // Utility function to format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize Google Drive sync
window.googleDriveSync = new GoogleDriveSync();