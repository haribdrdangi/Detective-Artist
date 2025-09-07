# Criminal Finder Frontend Integration Guide

This guide explains how to integrate the existing frontend HTML files with the Criminal Finder backend server.

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
cd criminal-finder-backend
npm run server:dev
```

The server will start on `http://localhost:3001`

### 2. Add Backend Integration to Your HTML

Add these scripts to your HTML files:

```html
<!-- Socket.IO Client -->
<script src="https://cdn.socket.io/4.8.1/socket.io.min.js"></script>

<!-- Criminal Finder API Integration -->
<script src="criminal-finder-backend/frontend-integration.js"></script>
```

### 3. Set Your Gemini API Key

In `criminal-finder-backend/.env.local`:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

## 📋 Integration Steps

### Step 1: Update HTML Files

For each HTML file (`detective-artist-ai-clean.html`, etc.), add the integration:

```html
<!DOCTYPE html>
<html>
<head>
    <!-- Your existing head content -->
    
    <!-- Add these before closing </head> -->
    <script src="https://cdn.socket.io/4.8.1/socket.io.min.js"></script>
    <script src="criminal-finder-backend/frontend-integration.js"></script>
</head>
<body>
    <!-- Your existing body content -->
    
    <script>
        // Initialize the API when page loads
        document.addEventListener('DOMContentLoaded', function() {
            // Set up event listeners for backend integration
            setupCriminalFinderIntegration();
        });

        function setupCriminalFinderIntegration() {
            const api = window.CriminalFinderAPI;
            
            // Listen for connection events
            api.on('connected', function() {
                console.log('Connected to Criminal Finder backend');
                updateUIConnectionStatus(true);
            });

            api.on('disconnected', function() {
                console.log('Disconnected from backend');
                updateUIConnectionStatus(false);
            });

            // Listen for detective responses
            api.on('detectiveResponse', function(data) {
                displayDetectiveResponse(data.text, data.audioData);
                
                if (data.shouldGenerateImage) {
                    // Auto-generate image based on conversation
                    const description = extractConversationDescription(data.conversationContext);
                    api.generateCriminalFace(description);
                }
            });

            // Listen for generated images
            api.on('imageGenerated', function(data) {
                displayGeneratedImage(data.imageData, data.mimeType);
            });

            // Listen for rate limit warnings
            api.on('rateLimitExceeded', function(data) {
                showRateLimitWarning(data.service, data.message);
            });

            // Listen for errors
            api.on('error', function(data) {
                showErrorMessage(data.message);
            });
        }

        // Update your existing microphone button handler
        function handleMicrophoneClick() {
            const api = window.CriminalFinderAPI;
            
            if (!api.isSessionActive()) {
                // Start detective session first
                api.startDetectiveSession();
            }
            
            // Toggle recording
            if (api.mediaRecorder && api.mediaRecorder.state === 'recording') {
                api.stopVoiceRecording();
                updateMicrophoneUI(false);
            } else {
                api.startVoiceRecording();
                updateMicrophoneUI(true);
            }
        }

        // Helper functions to integrate with your existing UI
        function updateUIConnectionStatus(connected) {
            // Update your UI to show connection status
            const statusElement = document.querySelector('.connection-status');
            if (statusElement) {
                statusElement.textContent = connected ? 'Connected' : 'Disconnected';
                statusElement.className = connected ? 'connected' : 'disconnected';
            }
        }

        function displayDetectiveResponse(text, audioData) {
            // Display detective's text response
            const responseElement = document.querySelector('.detective-response');
            if (responseElement) {
                responseElement.textContent = text;
            }

            // Play audio response if available
            if (audioData) {
                const audio = new Audio(`data:audio/wav;base64,${audioData}`);
                audio.play();
            }
        }

        function displayGeneratedImage(imageData, mimeType) {
            // Display the generated criminal face
            const imageElement = document.querySelector('.generated-face');
            if (imageElement) {
                imageElement.src = `data:${mimeType};base64,${imageData}`;
                imageElement.style.display = 'block';
            }
        }

        function updateMicrophoneUI(recording) {
            const micButton = document.querySelector('.microphone-btn');
            if (micButton) {
                micButton.classList.toggle('recording', recording);
                micButton.textContent = recording ? 'Stop Recording' : 'Start Recording';
            }
        }

        function showRateLimitWarning(service, message) {
            // Show rate limit warning to user
            alert(`Rate limit reached for ${service}: ${message}`);
        }

        function showErrorMessage(message) {
            // Show error message to user
            console.error('Criminal Finder Error:', message);
            alert(`Error: ${message}`);
        }

        function extractConversationDescription(conversationContext) {
            // Extract description from conversation for image generation
            return conversationContext.join(' ');
        }
    </script>
</body>
</html>
```

### Step 2: Update CSS Classes

Make sure your HTML elements have the right classes for automatic integration:

```css
/* Microphone button */
.microphone-btn, .mic-button {
    /* Your existing styles */
}

.microphone-btn.recording {
    background-color: #ff4444;
    animation: pulse 1s infinite;
}

/* Generated image container */
.generated-face {
    max-width: 100%;
    border-radius: 10px;
    display: none;
}

/* Connection status */
.connection-status.connected {
    color: #4CAF50;
}

.connection-status.disconnected {
    color: #f44336;
}

/* Detective response */
.detective-response {
    background: #2a2a2a;
    padding: 15px;
    border-radius: 8px;
    margin: 10px 0;
}
```

## 🎯 API Usage Examples

### Basic Voice Interaction

```javascript
const api = window.CriminalFinderAPI;

// Start a detective session
api.startDetectiveSession();

// Listen for detective responses
api.on('detectiveResponse', function(data) {
    console.log('Detective says:', data.text);
});

// Start voice recording
api.startVoiceRecording();

// Stop voice recording (will automatically send to backend)
api.stopVoiceRecording();
```

### Image Generation

```javascript
// Generate criminal face from description
api.generateCriminalFace("Male, 30s, brown hair, blue eyes, scar on left cheek");

// Listen for generated image
api.on('imageGenerated', function(data) {
    const img = document.createElement('img');
    img.src = `data:${data.mimeType};base64,${data.imageData}`;
    document.body.appendChild(img);
});

// Generate multiple angles
api.generateMultipleAngles("Same description as above");
```

### Session Management

```javascript
// Check connection status
if (api.isBackendConnected()) {
    console.log('Backend is connected');
}

// Check session status
if (api.isSessionActive()) {
    console.log('Detective session is active');
}

// End session
api.endDetectiveSession();
```

## 🔧 Customization

### Custom Event Handlers

```javascript
// Custom detective response handler
api.on('detectiveResponse', function(data) {
    // Your custom logic here
    updateConversationUI(data.text);
    
    if (data.shouldGenerateImage) {
        showImageGenerationProgress();
    }
});

// Custom image generation handler
api.on('imageGenerated', function(data) {
    // Your custom logic here
    hideImageGenerationProgress();
    displayImageInCustomContainer(data.imageData);
});
```

### Custom UI Integration

```javascript
// Override default microphone handling
document.querySelector('#my-custom-mic-btn').addEventListener('click', function() {
    if (api.isSessionActive()) {
        api.startVoiceRecording();
    } else {
        api.startDetectiveSession();
    }
});

// Custom image generation trigger
document.querySelector('#generate-face-btn').addEventListener('click', function() {
    const description = document.querySelector('#description-input').value;
    api.generateCriminalFace(description);
});
```

## 🐛 Troubleshooting

### Common Issues

1. **Connection Failed**: Make sure backend server is running on port 3001
2. **No Audio**: Check microphone permissions in browser
3. **Rate Limits**: Monitor usage with `api.getServerStatus()`
4. **API Key**: Ensure `GEMINI_API_KEY` is set in `.env.local`

### Debug Mode

```javascript
// Enable debug logging
api.on('connected', () => console.log('✅ Connected'));
api.on('disconnected', () => console.log('❌ Disconnected'));
api.on('error', (data) => console.error('🚨 Error:', data));
```

## 📊 Monitoring

Check server status:
```javascript
api.getServerStatus().then(status => {
    console.log('Server Status:', status);
    console.log('Active Connections:', status.activeConnections);
    console.log('Rate Limits:', status.rateLimits);
});
```

## 🎉 Testing

Use the test client:
```bash
# Open in browser
open criminal-finder-backend/client-test.html
```

This provides a complete testing interface for all backend features.
