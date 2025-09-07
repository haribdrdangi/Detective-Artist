/**
 * Criminal Finder Frontend Integration
 * 
 * This script provides integration between the existing frontend HTML files
 * and the Criminal Finder backend server with Gemini Live API.
 * 
 * Usage: Include this script in your HTML files and call CriminalFinderAPI.init()
 */

class CriminalFinderAPI {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.sessionActive = false;
        this.backendUrl = 'http://localhost:3001';
        this.callbacks = {};
        this.mediaRecorder = null;
        this.audioChunks = [];
    }

    /**
     * Initialize the API connection
     */
    async init() {
        try {
            // Load Socket.IO if not already loaded
            if (typeof io === 'undefined') {
                await this.loadSocketIO();
            }

            this.connect();
            this.setupEventListeners();
            console.log('Criminal Finder API initialized');
        } catch (error) {
            console.error('Failed to initialize Criminal Finder API:', error);
        }
    }

    /**
     * Load Socket.IO library dynamically
     */
    loadSocketIO() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.socket.io/4.8.1/socket.io.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Connect to the backend server
     */
    connect() {
        this.socket = io(this.backendUrl);

        this.socket.on('connect', () => {
            this.isConnected = true;
            console.log('Connected to Criminal Finder backend');
            this.emit('connected');
        });

        this.socket.on('disconnect', () => {
            this.isConnected = false;
            this.sessionActive = false;
            console.log('Disconnected from Criminal Finder backend');
            this.emit('disconnected');
        });

        this.socket.on('detective-session-started', (data) => {
            this.sessionActive = true;
            console.log('Detective session started:', data.sessionId);
            this.emit('sessionStarted', data);
        });

        this.socket.on('detective-response', (data) => {
            console.log('Detective response:', data);
            this.emit('detectiveResponse', data);
            
            // Auto-generate image if detective suggests it
            if (data.shouldGenerateImage) {
                this.emit('shouldGenerateImage', data);
            }
        });

        this.socket.on('criminal-face-generated', (data) => {
            console.log('Criminal face generated');
            this.emit('imageGenerated', data);
        });

        this.socket.on('criminal-face-edited', (data) => {
            console.log('Criminal face edited');
            this.emit('imageEdited', data);
        });

        this.socket.on('multiple-angles-generated', (data) => {
            console.log('Multiple angles generated');
            this.emit('multipleAnglesGenerated', data);
        });

        this.socket.on('rate-limit-exceeded', (data) => {
            console.warn('Rate limit exceeded:', data);
            this.emit('rateLimitExceeded', data);
        });

        this.socket.on('error', (data) => {
            console.error('Backend error:', data);
            this.emit('error', data);
        });

        this.socket.on('detective-session-ended', () => {
            this.sessionActive = false;
            console.log('Detective session ended');
            this.emit('sessionEnded');
        });
    }

    /**
     * Start a detective interrogation session
     */
    startDetectiveSession() {
        if (this.socket && this.isConnected) {
            this.socket.emit('start-detective-session');
            return true;
        }
        return false;
    }

    /**
     * End the current detective session
     */
    endDetectiveSession() {
        if (this.socket && this.isConnected) {
            this.socket.emit('end-detective-session');
            return true;
        }
        return false;
    }

    /**
     * Start recording voice input
     */
    async startVoiceRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    sampleRate: 16000,
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true
                }
            });

            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
            });

            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                this.processRecordedAudio();
            };

            this.mediaRecorder.start(1000); // Collect data every second
            this.emit('recordingStarted');
            return true;

        } catch (error) {
            console.error('Failed to start voice recording:', error);
            this.emit('recordingError', error);
            return false;
        }
    }

    /**
     * Stop voice recording and send to backend
     */
    stopVoiceRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.mediaRecorder.stop();
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            this.emit('recordingStopped');
            return true;
        }
        return false;
    }

    /**
     * Process recorded audio and send to backend
     */
    async processRecordedAudio() {
        if (this.audioChunks.length === 0) return;

        try {
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
            const audioBuffer = await audioBlob.arrayBuffer();
            const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

            this.sendVoiceInput(base64Audio, 'audio/webm');
        } catch (error) {
            console.error('Failed to process recorded audio:', error);
            this.emit('processingError', error);
        }
    }

    /**
     * Send voice input to backend
     */
    sendVoiceInput(audioData, mimeType = 'audio/webm') {
        if (this.socket && this.isConnected && this.sessionActive) {
            this.socket.emit('witness-voice-input', {
                audioData: audioData,
                mimeType: mimeType
            });
            return true;
        }
        return false;
    }

    /**
     * Generate criminal face image
     */
    generateCriminalFace(description) {
        if (this.socket && this.isConnected) {
            this.socket.emit('generate-criminal-face', {
                description: description
            });
            return true;
        }
        return false;
    }

    /**
     * Edit existing criminal face
     */
    editCriminalFace(baseImageData, editInstruction) {
        if (this.socket && this.isConnected) {
            this.socket.emit('edit-criminal-face', {
                baseImageData: baseImageData,
                editInstruction: editInstruction
            });
            return true;
        }
        return false;
    }

    /**
     * Generate multiple viewing angles
     */
    generateMultipleAngles(description) {
        if (this.socket && this.isConnected) {
            this.socket.emit('generate-multiple-angles', {
                description: description
            });
            return true;
        }
        return false;
    }

    /**
     * Generate summary report
     */
    generateSummary(conversationHistory, imageDescriptions) {
        if (this.socket && this.isConnected) {
            this.socket.emit('generate-summary', {
                conversationHistory: conversationHistory,
                imageDescriptions: imageDescriptions
            });
            return true;
        }
        return false;
    }

    /**
     * Get session status
     */
    getSessionStatus() {
        if (this.socket && this.isConnected) {
            this.socket.emit('get-session-status');
            return true;
        }
        return false;
    }

    /**
     * Register event callback
     */
    on(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    /**
     * Remove event callback
     */
    off(event, callback) {
        if (this.callbacks[event]) {
            this.callbacks[event] = this.callbacks[event].filter(cb => cb !== callback);
        }
    }

    /**
     * Emit event to registered callbacks
     */
    emit(event, data) {
        if (this.callbacks[event]) {
            this.callbacks[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in callback for event ${event}:`, error);
                }
            });
        }
    }

    /**
     * Check if connected to backend
     */
    isBackendConnected() {
        return this.isConnected;
    }

    /**
     * Check if detective session is active
     */
    isSessionActive() {
        return this.sessionActive;
    }

    /**
     * Get backend server status
     */
    async getServerStatus() {
        try {
            const response = await fetch(`${this.backendUrl}/api/status`);
            return await response.json();
        } catch (error) {
            console.error('Failed to get server status:', error);
            return null;
        }
    }

    /**
     * Setup additional event listeners for UI integration
     */
    setupEventListeners() {
        // Listen for microphone button clicks
        document.addEventListener('click', (event) => {
            if (event.target.matches('.microphone-btn, .mic-button, [data-action="record"]')) {
                this.handleMicrophoneClick(event.target);
            }
        });

        // Listen for generate image buttons
        document.addEventListener('click', (event) => {
            if (event.target.matches('.generate-btn, [data-action="generate"]')) {
                this.handleGenerateClick(event.target);
            }
        });
    }

    /**
     * Handle microphone button clicks
     */
    handleMicrophoneClick(button) {
        if (!this.sessionActive) {
            this.startDetectiveSession();
        }

        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.stopVoiceRecording();
            button.classList.remove('recording');
        } else {
            this.startVoiceRecording();
            button.classList.add('recording');
        }
    }

    /**
     * Handle generate button clicks
     */
    handleGenerateClick(button) {
        const description = this.extractDescriptionFromUI();
        if (description) {
            this.generateCriminalFace(description);
        }
    }

    /**
     * Extract description from UI elements
     */
    extractDescriptionFromUI() {
        // Try to find description in various common input elements
        const selectors = [
            'input[name="description"]',
            'textarea[name="description"]',
            '.description-input',
            '#description',
            '.witness-input'
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && element.value.trim()) {
                return element.value.trim();
            }
        }

        return null;
    }
}

// Create global instance
window.CriminalFinderAPI = new CriminalFinderAPI();

// Auto-initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.CriminalFinderAPI.init();
    });
} else {
    window.CriminalFinderAPI.init();
}
