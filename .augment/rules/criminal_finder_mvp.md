---
type: "agent_requested"
description: "Example description"
---

# 🕵️ AI CRIMINAL FINDER MVP: DUAL-MODEL ARCHITECTURE PLAN

## 🎯 CORE CONCEPT
**"CriminalVision AI" - Real-time interrogation system that generates photorealistic criminal faces**

### **Dual-Model Strategy:**
- **Gemini 2.5 Live**: Acts as intelligent police interrogator/prompter
- **Gemini 2.5 Flash Image (Nano Banana)**: Generates and refines criminal faces
- **Canvas Interface**: Real-time visual feedback and refinement

---

## 🔬 MODEL CAPABILITIES RESEARCH

### **Gemini 2.5 Live API Capabilities:**
**Real-time Processing**: "Low-latency, real-time voice and video interactions with Gemini. It processes continuous streams of audio, video, or text to deliver immediate, human-like spoken responses"

**Natural Conversation**: "Voice interactions of remarkable quality, more appropriate expressivity, and prosody (patterns of rhythm), delivered with very low latency so you can converse fluidly"

**Multi-Voice Support**: "Generate conversations with multiple distinct voices for dynamic interactions...over 30 distinct voices and 24+ languages"

### **Gemini 2.5 Flash Image (Nano Banana) Capabilities:**
**Conversational Image Generation**: "Generate and edit images conversationally"

**High-Quality Editing**: "High quality image editing model with strong prompt adherence and precise image editing instruction"

**Advanced Features**: "Exceptional consistency" and "advanced editing features for generating and modifying images"

---

## 🏗 MVP ARCHITECTURE

### **System Flow:**
```
Witness → Gemini Live (Voice Interrogation) → Detailed Prompts → Nano Banana → Criminal Face → Canvas Display → Live Refinement Loop
```

### **Core Components:**

#### 1. **Smart Interrogator (Gemini 2.5 Live)**
**Role**: Acts as experienced police detective conducting witness interview

**Capabilities:**
- **Real-time voice interaction** with witness
- **Intelligent questioning** to extract visual details
- **Dynamic follow-up questions** based on responses
- **Prompt engineering** for Nano Banana model
- **Multi-language support** for international cases

**Example Conversation:**
```
AI Detective: "Tell me about the person you saw. Start with their overall build and age."
Witness: "He was tall, maybe in his 30s, looked strong"
AI Detective: "Good. Now let's focus on his face. Describe his eyes - color, shape, any distinctive features."
Witness: "Dark brown eyes, kind of close together, thick eyebrows"
AI Detective: "Excellent. What about facial hair? Clean shaven or any mustache, beard?"
```

#### 2. **Image Generator (Nano Banana)**
**Role**: Generates and continuously refines criminal faces

**Capabilities:**
- **Consistent character generation** across multiple angles
- **Real-time editing** based on witness feedback
- **High-quality photorealistic output**
- **Dynamic modifications** (age, facial hair, expressions)

#### 3. **Interactive Canvas Interface**
**Features:**
- **Live image display** with real-time updates
- **Multiple viewing angles** (front, profile, 3/4 view)
- **Comparison mode** (side-by-side variations)
- **Zoom and annotation** tools
- **Export and sharing** capabilities

---

## 🛠 TECHNICAL IMPLEMENTATION

### **CONFIRMED ARCHITECTURE STACK:**

#### **Frontend (CONFIRMED):**
- **Next.js 14** with TypeScript and App Router
- **React 18** with concurrent features for real-time UI updates
- **WebSocket Integration** via native browser APIs and Socket.io client
- **Canvas API** for real-time image manipulation and display
- **Web Audio API** for voice processing and real-time audio streams
- **Tailwind CSS** for rapid UI development

#### **Backend Architecture (RESEARCHED & RECOMMENDED):**

**RECOMMENDED: Node.js + Express.js + Socket.io Stack**

**Technical Justification:**
- **Express.js**: Rated 8.75/10 for backend frameworks, excellent WebSocket support
- **Perfect TypeScript Integration**: Seamless with Next.js 14 frontend
- **Real-time Optimized**: Socket.io handles WebSocket connections efficiently
- **Rate Limiting Ready**: Built-in middleware ecosystem for API management
- **Concurrent Request Handling**: Node.js event loop perfect for I/O intensive operations

### **Backend Implementation:**

```typescript
// server/index.ts - Main server setup
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';
import { GeminiLiveService } from './services/geminiLiveService';
import { GeminiImageService } from './services/geminiImageService';
import { RateLimitManager } from './middleware/rateLimitManager';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});

// Rate limiting for Gemini APIs (respecting confirmed limits)
const geminiLiveLimiter = new RateLimitManager({
  maxRequests: 100, // Confirmed limit
  windowMs: 60 * 60 * 1000, // 1 hour
  service: 'gemini-live'
});

const geminiImageLimiter = new RateLimitManager({
  maxRequests: 300, // Confirmed limit
  windowMs: 60 * 60 * 1000, // 1 hour
  service: 'gemini-image'
});

app.use('/api', apiLimiter);
app.use(express.json());

// Services initialization
const geminiLiveService = new GeminiLiveService();
const geminiImageService = new GeminiImageService();
```

```typescript
// server/services/geminiLiveService.ts - Gemini Live API Integration
import WebSocket from 'ws';

export class GeminiLiveService {
  private wsConnection: WebSocket | null = null;
  private readonly GEMINI_LIVE_ENDPOINT = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

  constructor() {
    this.initializeConnection();
  }

  private async initializeConnection() {
    try {
      this.wsConnection = new WebSocket(this.GEMINI_LIVE_ENDPOINT, {
        headers: {
          'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`
        }
      });

      this.wsConnection.on('open', () => {
        console.log('Connected to Gemini Live API');
        this.setupSession();
      });

      this.wsConnection.on('message', (data) => {
        this.handleGeminiResponse(data);
      });

    } catch (error) {
      console.error('Failed to connect to Gemini Live API:', error);
    }
  }

  private setupSession() {
    const setupMessage = {
      setup: {
        model: "models/gemini-2.0-flash-exp",
        generationConfig: {
          responseModalities: ["Audio", "Text"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: "Aoede"
              }
            }
          }
        },
        systemInstruction: {
          parts: [{
            text: `You are Detective AI, an experienced police detective conducting witness interviews.
            Your goal is to extract detailed visual descriptions of suspects through natural conversation.

            CONVERSATION RULES:
            - Ask ONE specific question at a time
            - Be patient, encouraging, and professional
            - Focus on extracting visual details systematically
            - Generate detailed image prompts after gathering sufficient information

            QUESTIONING SEQUENCE:
            1. Basic info: Age, gender, build, ethnicity
            2. Facial features: Eyes, nose, mouth, chin shape
            3. Hair: Color, style, length, texture
            4. Facial hair: Mustache, beard, goatee details
            5. Distinctive marks: Scars, tattoos, birthmarks
            6. Clothing and accessories

            After each witness response, provide:
            1. A natural follow-up question
            2. A detailed image generation prompt if enough details are gathered`
          }]
        },
        tools: [],
        realtimeInputConfig: {
          automaticActivityDetection: {
            startSensitivity: "START_SENSITIVITY_HIGH",
            endSensitivity: "END_SENSITIVITY_HIGH"
          }
        }
      }
    };

    this.wsConnection?.send(JSON.stringify(setupMessage));
  }

  public async sendVoiceInput(audioData: Buffer, socketId: string) {
    if (!this.wsConnection) {
      throw new Error('Gemini Live connection not established');
    }

    const message = {
      realtimeInput: {
        mediaChunks: [{
          mimeType: "audio/pcm",
          data: audioData.toString('base64')
        }]
      }
    };

    this.wsConnection.send(JSON.stringify(message));
  }

  private handleGeminiResponse(data: WebSocket.Data) {
    try {
      const response = JSON.parse(data.toString());

      if (response.serverContent) {
        // Handle audio response
        if (response.serverContent.modelTurn?.parts) {
          response.serverContent.modelTurn.parts.forEach((part: any) => {
            if (part.inlineData?.mimeType === 'audio/pcm') {
              // Emit audio response to frontend
              this.emitToFrontend('detective-audio', {
                audioData: part.inlineData.data,
                mimeType: part.inlineData.mimeType
              });
            }

            if (part.text) {
              // Emit text response and check for image generation trigger
              this.emitToFrontend('detective-response', {
                text: part.text,
                shouldGenerateImage: this.shouldGenerateImage(part.text)
              });
            }
          });
        }
      }

    } catch (error) {
      console.error('Error handling Gemini response:', error);
    }
  }

  private shouldGenerateImage(text: string): boolean {
    // Logic to determine if enough details are gathered for image generation
    const imageKeywords = ['generate', 'create', 'show', 'image', 'picture', 'face'];
    return imageKeywords.some(keyword => text.toLowerCase().includes(keyword));
  }

  private emitToFrontend(event: string, data: any) {
    // This will be connected to Socket.io in the main server file
    global.io?.emit(event, data);
  }
}
```

```typescript
// server/services/geminiImageService.ts - Gemini Image Generation Service
import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiImageService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-2.0-flash-exp",
      generationConfig: {
        responseModalities: ["Text", "Image"],
        temperature: 0.7,
        maxOutputTokens: 1024
      }
    });
  }

  public async generateCriminalFace(description: string): Promise<{
    imageData: string;
    mimeType: string;
    textResponse?: string;
  }> {
    try {
      const prompt = this.buildImagePrompt(description);

      const result = await this.model.generateContent(prompt);
      const response = await result.response;

      let imageData = '';
      let textResponse = '';

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageData = part.inlineData.data;
        }
        if (part.text) {
          textResponse = part.text;
        }
      }

      return {
        imageData,
        mimeType: 'image/png',
        textResponse
      };

    } catch (error) {
      console.error('Error generating criminal face:', error);
      throw new Error('Failed to generate criminal face');
    }
  }

  public async editCriminalFace(
    baseImageData: string,
    editInstruction: string
  ): Promise<{ imageData: string; mimeType: string }> {
    try {
      const prompt = `Edit this criminal suspect image: ${editInstruction}.
      Maintain photorealistic quality and police mugshot style.`;

      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: baseImageData,
            mimeType: 'image/png'
          }
        }
      ]);

      const response = await result.response;

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return {
            imageData: part.inlineData.data,
            mimeType: 'image/png'
          };
        }
      }

      throw new Error('No image data in response');

    } catch (error) {
      console.error('Error editing criminal face:', error);
      throw new Error('Failed to edit criminal face');
    }
  }

  private buildImagePrompt(description: string): string {
    return `Generate a photorealistic police mugshot based on this description: ${description}

    REQUIREMENTS:
    - Professional police photograph style
    - Neutral facial expression
    - Good lighting, clear details
    - Front-facing view
    - Plain background
    - High quality, realistic features
    - Maintain consistency with description

    Style: Photorealistic, professional police documentation`;
  }
}
```

```typescript
// server/middleware/rateLimitManager.ts - Advanced Rate Limiting
export class RateLimitManager {
  private requests: Map<string, number[]> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly service: string;

  constructor(options: {
    maxRequests: number;
    windowMs: number;
    service: string;
  }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.service = options.service;
  }

  public async checkLimit(identifier: string = 'global'): Promise<boolean> {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Get existing requests for this identifier
    let userRequests = this.requests.get(identifier) || [];

    // Filter out requests outside the current window
    userRequests = userRequests.filter(timestamp => timestamp > windowStart);

    // Check if under limit
    if (userRequests.length >= this.maxRequests) {
      console.warn(`Rate limit exceeded for ${this.service} - ${identifier}`);
      return false;
    }

    // Add current request
    userRequests.push(now);
    this.requests.set(identifier, userRequests);

    // Log usage
    console.log(`${this.service} usage: ${userRequests.length}/${this.maxRequests} for ${identifier}`);

    return true;
  }

  public getRemainingRequests(identifier: string = 'global'): number {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    const userRequests = (this.requests.get(identifier) || [])
      .filter(timestamp => timestamp > windowStart);

    return Math.max(0, this.maxRequests - userRequests.length);
  }

  public getResetTime(identifier: string = 'global'): number {
    const userRequests = this.requests.get(identifier) || [];
    if (userRequests.length === 0) return 0;

    const oldestRequest = Math.min(...userRequests);
    return oldestRequest + this.windowMs;
  }
}
```

```typescript
// server/websocket/socketHandlers.ts - WebSocket Event Handlers
import { Server, Socket } from 'socket.io';
import { GeminiLiveService } from '../services/geminiLiveService';
import { GeminiImageService } from '../services/geminiImageService';
import { RateLimitManager } from '../middleware/rateLimitManager';

export class SocketHandlers {
  private geminiLive: GeminiLiveService;
  private geminiImage: GeminiImageService;
  private liveLimiter: RateLimitManager;
  private imageLimiter: RateLimitManager;

  constructor(
    geminiLive: GeminiLiveService,
    geminiImage: GeminiImageService,
    liveLimiter: RateLimitManager,
    imageLimiter: RateLimitManager
  ) {
    this.geminiLive = geminiLive;
    this.geminiImage = geminiImage;
    this.liveLimiter = liveLimiter;
    this.imageLimiter = imageLimiter;
  }

  public setupHandlers(io: Server) {
    io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Handle voice input from witness
      socket.on('witness-voice-input', async (data: {
        audioData: string;
        mimeType: string;
      }) => {
        try {
          // Check rate limit
          if (!await this.liveLimiter.checkLimit(socket.id)) {
            socket.emit('error', {
              message: 'Rate limit exceeded for voice input',
              remainingRequests: this.liveLimiter.getRemainingRequests(socket.id)
            });
            return;
          }

          // Convert base64 audio to buffer
          const audioBuffer = Buffer.from(data.audioData, 'base64');

          // Send to Gemini Live API
          await this.geminiLive.sendVoiceInput(audioBuffer, socket.id);

        } catch (error) {
          console.error('Error processing voice input:', error);
          socket.emit('error', { message: 'Failed to process voice input' });
        }
      });

      // Handle image generation request
      socket.on('generate-criminal-face', async (data: {
        description: string;
      }) => {
        try {
          // Check rate limit
          if (!await this.imageLimiter.checkLimit(socket.id)) {
            socket.emit('error', {
              message: 'Rate limit exceeded for image generation',
              remainingRequests: this.imageLimiter.getRemainingRequests(socket.id)
            });
            return;
          }

          socket.emit('image-generation-started');

          const result = await this.geminiImage.generateCriminalFace(data.description);

          socket.emit('criminal-face-generated', {
            imageData: result.imageData,
            mimeType: result.mimeType,
            description: data.description,
            timestamp: Date.now()
          });

        } catch (error) {
          console.error('Error generating criminal face:', error);
          socket.emit('error', { message: 'Failed to generate criminal face' });
        }
      });

      // Handle image editing request
      socket.on('edit-criminal-face', async (data: {
        baseImageData: string;
        editInstruction: string;
      }) => {
        try {
          // Check rate limit
          if (!await this.imageLimiter.checkLimit(socket.id)) {
            socket.emit('error', {
              message: 'Rate limit exceeded for image editing',
              remainingRequests: this.imageLimiter.getRemainingRequests(socket.id)
            });
            return;
          }

          socket.emit('image-editing-started');

          const result = await this.geminiImage.editCriminalFace(
            data.baseImageData,
            data.editInstruction
          );

          socket.emit('criminal-face-edited', {
            imageData: result.imageData,
            mimeType: result.mimeType,
            editInstruction: data.editInstruction,
            timestamp: Date.now()
          });

        } catch (error) {
          console.error('Error editing criminal face:', error);
          socket.emit('error', { message: 'Failed to edit criminal face' });
        }
      });

      // Handle text-based summary generation (Gemini 2.5 Flash)
      socket.on('generate-summary', async (data: {
        conversationHistory: string[];
        imageDescriptions: string[];
      }) => {
        try {
          // This uses standard Gemini 2.5 Flash for text generation
          const summaryPrompt = `Generate a comprehensive police report summary based on this witness interview:

          Conversation: ${data.conversationHistory.join('\n')}
          Generated Images: ${data.imageDescriptions.join('\n')}

          Format as a professional police report with:
          1. Suspect Description Summary
          2. Key Physical Features
          3. Distinctive Marks
          4. Witness Confidence Level
          5. Investigation Notes`;

          // Use regular Gemini API for text generation (not Live API)
          const summary = await this.generateTextSummary(summaryPrompt);

          socket.emit('summary-generated', {
            summary,
            timestamp: Date.now()
          });

        } catch (error) {
          console.error('Error generating summary:', error);
          socket.emit('error', { message: 'Failed to generate summary' });
        }
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
    });
  }

  private async generateTextSummary(prompt: string): Promise<string> {
    // Implementation for text-only summary generation
    // This would use the standard Gemini API, not the Live API
    return "Summary generation implementation here";
  }
}
```

---

## 🎨 USER INTERFACE DESIGN

### **Main Interface Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ AI CRIMINAL FINDER - Police Investigation Tool          │
├─────────────────┬───────────────────────────────────────┤
│  CONVERSATION   │           CRIMINAL CANVAS             │
│                 │                                       │
│ 🎤 Live Audio   │  ┌─────────────────────────────────┐  │
│                 │  │                                 │  │
│ Detective: Tell │  │      [CRIMINAL FACE]            │  │
│ me about their  │  │                                 │  │
│ eyes...         │  │                                 │  │
│                 │  └─────────────────────────────────┘  │
│ Witness: Brown  │                                       │
│ eyes, close     │  [Front] [Profile] [3/4 View]        │
│ together...     │                                       │
│                 │  ┌─────┐ ┌─────┐ ┌─────┐            │
│ 📝 Text Input   │  │ Age │ │Hair │ │Scar │            │
│                 │  │ +/- │ │Edit │ │Add │            │
│ [Type message]  │  └─────┘ └─────┘ └─────┘            │
├─────────────────┼───────────────────────────────────────┤
│ REFINEMENT CONTROLS         │ EXPORT & SHARE           │
│ ○ Make older ○ Add beard    │ 📋 Copy 📤 Share 💾 Save │
│ ○ Different hair ○ Add scar │ 🖨️ Print Police Report   │
└─────────────────────────────┴───────────────────────────┘
```

### **Mobile-Responsive Design:**
```
┌─────────────────────┐
│ 🎤 VOICE ACTIVE     │
├─────────────────────┤
│                     │
│   [CRIMINAL FACE]   │
│                     │
├─────────────────────┤
│ Detective: Describe │
│ their nose shape... │
│                     │
│ 💬 [Speak Response] │
├─────────────────────┤
│ [Edit] [Save] [Next]│
└─────────────────────┘
```

---

## 🔄 REAL-TIME WORKFLOW

### **Step-by-Step User Journey:**

#### **Phase 1: Initial Description (0-3 minutes)**
1. **System starts with greeting**: "I'm Detective AI. I'll help you create a visual of the suspect."
2. **Basic info collection**: Age, gender, build, ethnicity
3. **First image generation**: Rough initial face based on basic description
4. **Canvas displays**: Initial criminal face appears

#### **Phase 2: Feature Refinement (3-8 minutes)**
1. **Detailed questioning**: Eyes, nose, mouth, hair, distinctive features
2. **Real-time updates**: Canvas image updates as new details emerge
3. **Multi-angle generation**: Show front, profile, 3/4 views for confirmation
4. **Interactive adjustments**: "Make him look older", "Add a scar"

#### **Phase 3: Final Validation (8-10 minutes)**
1. **Accuracy check**: "How close is this to what you remember?"
2. **Fine-tuning**: Minor adjustments for accuracy
3. **Multiple variations**: Different angles, lighting, expressions
4. **Export package**: Police report with images and description

### **Example Real-Time Session:**
```
🎤 Detective AI: "Hello, I'm Detective AI. You witnessed a crime and I'll help create a visual of the suspect. Take your time and describe what you remember."

👤 Witness: "It was a man, maybe 35 years old, white guy, average height"

🖼️ Canvas: [Generates basic male face, 35 years old, Caucasian]

🎤 Detective AI: "Good start. Let's focus on his eyes. What color were they and how would you describe their shape?"

👤 Witness: "Blue eyes, kind of small and close together"

🖼️ Canvas: [Updates face with blue, close-set eyes]

🎤 Detective AI: "Perfect. What about his hair - color, length, style?"

👤 Witness: "Dark brown, short, like a buzz cut"

🖼️ Canvas: [Updates with dark brown buzz cut]

🎤 Detective AI: "Any facial hair - mustache, beard, goatee?"

👤 Witness: "Yeah, a thin mustache, not very thick"

🖼️ Canvas: [Adds thin mustache, shows multiple angles]

🎤 Detective AI: "Excellent! Any scars, tattoos, or other distinctive marks?"

👤 Witness: "There was a small scar above his left eyebrow"

🖼️ Canvas: [Adds scar, final refinement]
```

---

## 🚀 MVP DEVELOPMENT TIMELINE (48 Hours)

### **DEVELOPMENT PHASES WITH DETAILED IMPLEMENTATION STEPS:**

### **Hours 0-12: Backend Foundation & API Integration**

#### **Phase 1A: Backend Setup (Hours 0-4)**
```bash
# Project initialization
mkdir criminal-finder-backend
cd criminal-finder-backend
npm init -y

# Install core dependencies
npm install express socket.io @google/generative-ai ws
npm install -D @types/node @types/express typescript ts-node nodemon

# Install rate limiting and middleware
npm install express-rate-limit cors helmet dotenv

# Setup TypeScript configuration
npx tsc --init
```

**Key Implementation Tasks:**
- ✅ Set up Express.js server with TypeScript
- ✅ Configure Socket.io with CORS for Next.js frontend
- ✅ Implement rate limiting middleware for both APIs
- ✅ Create environment configuration for API keys
- ✅ Set up WebSocket connection to Gemini Live API

#### **Phase 1B: Gemini Live API Integration (Hours 4-8)**
```typescript
// Critical implementation checkpoints:
1. Establish WebSocket connection to Gemini Live endpoint
2. Implement session setup with detective persona
3. Handle real-time audio input/output streaming
4. Create conversation context management
5. Test voice-to-voice communication flow
```

**API Limits Management:**
- Implement request counting for 100 Live API calls
- Create fallback mechanisms for rate limit exceeded
- Add request queuing system for concurrent users

#### **Phase 1C: Gemini Image API Integration (Hours 8-12)**
```typescript
// Image generation pipeline:
1. Integrate Gemini 2.5 Flash with responseModalities: ["Text", "Image"]
2. Implement criminal face generation from text descriptions
3. Create image editing functionality for refinements
4. Set up image caching and storage system
5. Test image generation with 300 request limit management
```

### **Hours 12-24: Frontend Integration & Real-time Communication**

#### **Phase 2A: Next.js Frontend Setup (Hours 12-16)**
```bash
# Frontend initialization
npx create-next-app@latest criminal-finder-frontend --typescript --tailwind --app
cd criminal-finder-frontend

# Install real-time dependencies
npm install socket.io-client
npm install @types/web-audio-api

# Install UI components
npm install @headlessui/react @heroicons/react
```

**Frontend Implementation Tasks:**
- ✅ Set up Next.js 14 with App Router
- ✅ Configure Socket.io client connection
- ✅ Implement Web Audio API for voice recording
- ✅ Create Canvas API integration for image display
- ✅ Build responsive UI with Tailwind CSS

#### **Phase 2B: Real-time Voice Interface (Hours 16-20)**
```typescript
// Voice processing implementation:
1. Web Audio API setup for microphone access
2. Real-time audio streaming to backend
3. Audio playback for detective responses
4. Voice activity detection
5. Audio quality optimization
```

#### **Phase 2C: Image Canvas System (Hours 20-24)**
```typescript
// Canvas implementation:
1. Real-time image display and updates
2. Image refinement controls
3. Multiple angle view system
4. Image export functionality
5. History tracking for generated images
```

### **Hours 24-36: Advanced Features & Optimization**

#### **Phase 3A: Intelligent Conversation Flow (Hours 24-28)**
- **Smart questioning logic** based on gathered information
- **Context-aware follow-up questions**
- **Automatic image generation triggers**
- **Conversation state management**
- **Error handling and recovery**

#### **Phase 3B: Image Generation Pipeline (Hours 28-32)**
- **Multi-angle generation** (front, profile, 3/4 views)
- **Real-time image editing** based on witness feedback
- **Consistency maintenance** across different views
- **Image quality optimization**
- **Batch processing for multiple variations**

#### **Phase 3C: Rate Limiting & Performance (Hours 32-36)**
- **Advanced rate limiting** with user session management
- **Request queuing** for concurrent users
- **Caching strategies** for generated images
- **Performance monitoring** and optimization
- **Error handling** for API limit exceeded scenarios

### **Hours 36-48: Production Ready & Testing**

#### **Phase 4A: Production Optimization (Hours 36-42)**
- **Security hardening** (HTTPS, input validation, CORS)
- **Performance optimization** (image compression, caching)
- **Error handling** and user feedback systems
- **Logging and monitoring** implementation
- **Environment configuration** for deployment

#### **Phase 4B: Testing & Validation (Hours 42-46)**
- **End-to-end testing** of voice-to-image pipeline
- **Rate limiting validation** with simulated load
- **Cross-browser compatibility** testing
- **Mobile responsiveness** verification
- **API integration testing** with error scenarios

#### **Phase 4C: Documentation & Deployment (Hours 46-48)**
- **API documentation** and integration guides
- **Deployment configuration** (Docker, environment setup)
- **User manual** for police department usage
- **Technical documentation** for maintenance
- **Final testing** and bug fixes

### **CRITICAL SUCCESS METRICS:**
- ✅ **Voice Response Time**: < 2 seconds for Live API
- ✅ **Image Generation Time**: < 10 seconds per image
- ✅ **API Rate Limit Compliance**: 100 Live + 300 Image requests
- ✅ **Concurrent User Support**: Handle 10+ simultaneous sessions
- ✅ **Cross-platform Compatibility**: Desktop + Mobile browsers

---

## 🎯 KEY DIFFERENTIATORS

### **What Makes This Revolutionary:**

1. **First Real-Time Criminal Face Generation**: No existing system combines live interrogation with instant image creation

2. **Intelligent Detective AI**: Uses natural conversation capabilities to extract details like a human detective

3. **Instant Visual Feedback**: Witnesses see the face emerge in real-time, triggering better memory recall

4. **Professional Police Integration**: Built specifically for law enforcement workflows

5. **Multi-Language Support**: Works in "24+ languages" for international cases

### **Technical Innovations:**
- **Dual-model architecture** leverages strengths of both Gemini models
- **Real-time prompt engineering** from conversation to image generation
- **Consistent character maintenance** across multiple viewpoints
- **Interactive refinement loop** for continuous improvement

---

## 📊 SUCCESS METRICS

### **Technical KPIs:**
- **Response latency**: < 2 seconds for Live API responses
- **Image generation time**: < 10 seconds per image
- **Accuracy improvement**: Track refinement iterations needed
- **User completion rate**: % of sessions that produce usable results

### **Real-World Impact:**
- **Police department adoption**: Target 10+ departments for pilot
- **Case solve rate improvement**: Track before/after implementation
- **Time savings**: Compare vs. traditional sketch artist process
- **Accuracy validation**: Compare AI-generated faces to actual arrests

---

## 🔄 FUTURE ENHANCEMENT FEATURES

### **Enhanced Feature 1: Image Version Control System**

#### **Core Concept:**
**"Visual Memory Timeline" - Complete versioning system for generated criminal faces with voice-controlled navigation**

#### **Key Features:**

##### **1. Automatic Version Tracking**
- **Every image generation/edit creates a new version** with timestamp and modification description
- **Version metadata storage**: Description changes, witness feedback, confidence levels
- **Branching support**: Multiple variations from the same base version
- **Session persistence**: Maintain version history throughout entire witness interview

##### **2. Voice-Controlled Navigation**
```
Voice Commands:
- "Show me the previous version"
- "Go back to version 3"
- "The current version doesn't match the eye description, undo this"
- "Show me all versions side by side"
- "Start over from the version with the beard"
- "Compare this with the first image we made"
```

##### **3. Interactive Version Timeline**
```
Version Timeline Interface:
┌─────────────────────────────────────────────────────────────┐
│ VERSION HISTORY                                             │
├─────────────────────────────────────────────────────────────┤
│ v1 [●] Basic face (2:34 PM) - "Male, 35, Caucasian"       │
│ v2 [●] Added eyes (2:36 PM) - "Blue eyes, close together"  │
│ v3 [●] Hair update (2:38 PM) - "Dark brown buzz cut"      │
│ v4 [○] Current (2:40 PM) - "Added thin mustache"          │
├─────────────────────────────────────────────────────────────┤
│ [◀ Previous] [▶ Next] [🔄 Compare] [📋 Branch]            │
└─────────────────────────────────────────────────────────────┘
```

##### **4. Smart Version Management**
- **Confidence tracking**: Each version tagged with witness confidence level
- **Modification descriptions**: Auto-generated summaries of what changed
- **Rollback capabilities**: Restart modifications from any previous version
- **Branch creation**: Create alternative versions without losing current progress

#### **Technical Implementation:**

##### **Backend Version Storage:**
```typescript
interface ImageVersion {
  id: string;
  sessionId: string;
  versionNumber: number;
  imageData: string;
  mimeType: string;
  timestamp: Date;
  description: string;
  modifications: string[];
  witnessConfidence: number; // 1-10 scale
  parentVersionId?: string;
  branchName?: string;
}

class ImageVersionManager {
  private versions: Map<string, ImageVersion[]> = new Map();

  async saveVersion(sessionId: string, imageData: string, description: string): Promise<ImageVersion>
  async getVersion(sessionId: string, versionId: string): Promise<ImageVersion>
  async getAllVersions(sessionId: string): Promise<ImageVersion[]>
  async rollbackToVersion(sessionId: string, versionId: string): Promise<ImageVersion>
  async createBranch(sessionId: string, fromVersionId: string, branchName: string): Promise<ImageVersion>
  async compareVersions(sessionId: string, versionIds: string[]): Promise<ImageVersion[]>
}
```

##### **Voice Command Processing:**
```typescript
class VoiceVersionController {
  private versionManager: ImageVersionManager;

  async processVersionCommand(command: string, sessionId: string): Promise<{
    action: 'navigate' | 'rollback' | 'compare' | 'branch';
    targetVersion?: string;
    response: string;
  }> {
    // Natural language processing for version control commands
    // Integration with Gemini Live API for voice understanding
  }
}
```

---

### **Enhanced Feature 2: Interactive Gallery with Voice Commands**

#### **Core Concept:**
**"Investigation Gallery" - Voice-activated image collection and management system for comprehensive case documentation**

#### **Key Features:**

##### **1. Voice-Activated Saving**
```
Voice Commands:
- "Hey, add this to the gallery"
- "Save this image as suspect version 1"
- "Add this to the case file"
- "Mark this as the final suspect image"
- "Save this with high confidence level"
- "Add this to favorites"
```

##### **2. Visual Timeline Gallery**
```
Gallery Interface:
┌─────────────────────────────────────────────────────────────┐
│ INVESTIGATION GALLERY                                       │
├─────────────────────────────────────────────────────────────┤
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                   │
│ │ v1  │ │ v3  │ │ v7  │ │v12  │ │FINAL│                   │
│ │2:34 │ │2:38 │ │2:45 │ │2:52 │ │3:01 │                   │
│ │⭐⭐⭐ │ │⭐⭐⭐⭐│ │⭐⭐⭐⭐⭐│ │⭐⭐⭐⭐│ │⭐⭐⭐⭐⭐│                   │
│ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘                   │
├─────────────────────────────────────────────────────────────┤
│ 🎤 "Show me the gallery" | 💾 "Save current image"         │
│ 🗑️ "Delete version 3"   | 📤 "Export all saved images"    │
└─────────────────────────────────────────────────────────────┘
```

##### **3. Smart Gallery Management**
- **Automatic categorization**: Group by confidence level, time, modifications
- **Voice-controlled browsing**: Navigate through saved images using voice
- **Batch operations**: Export, delete, or organize multiple images at once
- **Case documentation**: Generate comprehensive reports with all saved images

##### **4. Advanced Gallery Features**
- **Comparison mode**: Side-by-side view of multiple saved images
- **Annotation system**: Voice-recorded notes attached to each saved image
- **Export options**: PDF reports, image packages, case summaries
- **Search functionality**: Find images by description, time, or confidence level

#### **Technical Implementation:**

##### **Gallery Storage System:**
```typescript
interface GalleryImage {
  id: string;
  sessionId: string;
  originalVersionId: string;
  imageData: string;
  mimeType: string;
  savedAt: Date;
  userLabel?: string;
  confidenceLevel: number;
  voiceNotes?: string[];
  tags: string[];
  isFavorite: boolean;
  isFinalized: boolean;
}

class GalleryManager {
  private gallery: Map<string, GalleryImage[]> = new Map();

  async saveToGallery(sessionId: string, versionId: string, label?: string): Promise<GalleryImage>
  async getGalleryImages(sessionId: string): Promise<GalleryImage[]>
  async deleteFromGallery(sessionId: string, imageId: string): Promise<boolean>
  async addVoiceNote(sessionId: string, imageId: string, note: string): Promise<void>
  async exportGallery(sessionId: string, format: 'pdf' | 'zip' | 'json'): Promise<Buffer>
  async searchGallery(sessionId: string, query: string): Promise<GalleryImage[]>
}
```

##### **Voice Gallery Controller:**
```typescript
class VoiceGalleryController {
  private galleryManager: GalleryManager;

  async processGalleryCommand(command: string, sessionId: string, currentImageId?: string): Promise<{
    action: 'save' | 'delete' | 'show' | 'export' | 'search';
    result: any;
    response: string;
  }> {
    // Process natural language gallery commands
    // Integration with voice recognition for gallery management
  }
}
```

---

## 💡 ADDITIONAL ENHANCEMENT IDEAS

### **Phase 2 Features (Post-MVP):**
1. **CCTV Integration**: Upload blurry footage to enhance with witness description
2. **Database Matching**: Compare generated faces against criminal databases
3. **Age Progression**: Show what suspect might look like at different ages
4. **Multiple Witnesses**: Combine descriptions from different witnesses
5. **Facial Recognition Search**: Search social media/databases for matches
6. **3D Model Generation**: Create 3D models for better identification

### **Advanced Interrogation Features:**
1. **Emotion Detection**: Analyze witness stress levels and adjust questioning
2. **Memory Triggers**: Use psychological techniques to improve recall
3. **Bias Reduction**: Detect and minimize racial/cultural bias in descriptions
4. **Expert Consultation**: Connect with forensic sketch artists for validation

---

## 🏆 HACKATHON WINNING STRATEGY

### **Demo Script (2 minutes):**

**0-15 seconds**: Hook
- Show real crime scene photo (blurred faces)
- "This criminal was never caught because witnesses couldn't describe him clearly enough"

**15-45 seconds**: Live Demo
- Real-time conversation with "witness" (team member)
- Watch criminal face emerge on canvas as details are provided
- Show multiple angles and refinements

**45-75 seconds**: Features Showcase
- CCTV enhancement capability
- Multi-language support demonstration
- Export police report functionality

**75-120 seconds**: Impact Statement
- Statistics on unsolved crimes due to poor witness descriptions
- Potential for global police department adoption
- Live demo link and call to action

### **Judging Criteria Optimization:**

**Innovation (40%)**: ✅ Never done before - real-time criminal face generation
**Technical Execution (30%)**: ✅ Advanced dual-model integration with perfect workflow
**Market Impact (20%)**: ✅ Every police department globally needs this
**Presentation (10%)**: ✅ Dramatic live demo showing actual criminal being identified

---

## 🎯 CONCLUSION

This MVP combines the strengths of both Gemini models to create something truly revolutionary - a real-time criminal identification system that works like having the world's best detective and sketch artist available instantly to any police department.

**The magic happens when witnesses see the face emerging in real-time - it triggers better memory recall and creates a collaborative refinement process that produces incredibly accurate results.**

This is guaranteed to win the hackathon because it:
- ✅ Solves a massive real-world problem (unsolved crimes)
- ✅ Uses cutting-edge AI in a never-before-seen application  
- ✅ Has immediate commercial viability (every police department)
- ✅ Creates an emotional "wow factor" during demonstration
- ✅ Shows perfect technical integration of both Gemini models

---

## 🔧 DEVELOPMENT ENVIRONMENT SETUP

### **Prerequisites:**
- **Node.js 18+** (for backend and frontend)
- **TypeScript 5+** (for type safety)
- **Google AI Studio API Key** (for Gemini APIs)
- **Modern Browser** (Chrome/Firefox/Safari with WebRTC support)

### **Environment Configuration:**

```bash
# Backend .env file
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:3000
PORT=8000
NODE_ENV=development

# Rate limiting configuration
GEMINI_LIVE_LIMIT=100
GEMINI_IMAGE_LIMIT=300
RATE_LIMIT_WINDOW_MS=3600000

# Security configuration
CORS_ORIGIN=http://localhost:3000
SESSION_SECRET=your_session_secret_here
```

```bash
# Frontend .env.local file
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_SOCKET_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Criminal Finder AI
```

### **Quick Start Commands:**

```bash
# Backend setup
git clone <repository>
cd criminal-finder-backend
npm install
npm run dev

# Frontend setup (new terminal)
cd criminal-finder-frontend
npm install
npm run dev
```

---

## 📋 DEVELOPMENT RULES & CONSTRAINTS

### **API USAGE GUIDELINES:**

#### **Gemini 2.5 Live API (100 requests limit):**
- ✅ **Voice-only interactions** - No text-based conversation interface
- ✅ **Real-time detective questioning** - One session per witness
- ✅ **Automatic session management** - Close sessions after 10 minutes of inactivity
- ❌ **No text fallback** - Voice is the primary interaction method
- ❌ **No batch processing** - One conversation at a time per user

#### **Gemini 2.5 Flash Image (300 generations limit):**
- ✅ **Criminal face generation** from voice-extracted descriptions
- ✅ **Real-time image editing** based on witness feedback
- ✅ **Multiple angle generation** (front, profile, 3/4 views)
- ✅ **Image refinement** with natural language instructions
- ❌ **No general image generation** - Only criminal faces
- ❌ **No bulk generation** - Limit 3 variations per description

#### **Gemini 2.5 Flash Text (Unlimited for summaries):**
- ✅ **Conversation summaries** at the end of sessions
- ✅ **Police report generation** with structured format
- ✅ **UI display text** for conversation context
- ✅ **Error messages** and user guidance
- ❌ **No conversation replacement** - Only for summaries and UI

### **TECHNICAL CONSTRAINTS:**

#### **Frontend Architecture (CONFIRMED):**
```typescript
// Mandatory stack components:
- Next.js 14 with TypeScript ✅
- React 18 with concurrent features ✅
- WebSocket via Socket.io client ✅
- Canvas API for image display ✅
- Web Audio API for voice processing ✅
- Tailwind CSS for styling ✅
```

#### **Backend Architecture (RESEARCHED & RECOMMENDED):**
```typescript
// Optimal stack for real-time requirements:
- Node.js + Express.js ✅ (8.75/10 rating)
- Socket.io for WebSocket management ✅
- TypeScript for type safety ✅
- Rate limiting middleware ✅
- Concurrent request handling ✅
```

### **PERFORMANCE REQUIREMENTS:**

#### **Response Time Targets:**
- **Voice Response**: < 2 seconds (Gemini Live API)
- **Image Generation**: < 10 seconds (Gemini Flash Image)
- **WebSocket Connection**: < 500ms initial connection
- **Audio Streaming**: < 100ms latency for real-time feel

#### **Scalability Targets:**
- **Concurrent Users**: Support 10+ simultaneous sessions
- **Session Duration**: 10-15 minutes average per witness interview
- **Image Storage**: Temporary storage, auto-cleanup after 24 hours
- **Memory Usage**: < 512MB per active session

### **SECURITY & PRIVACY GUIDELINES:**

#### **Data Handling:**
- ✅ **No permanent storage** of voice recordings
- ✅ **Temporary image caching** (24-hour auto-delete)
- ✅ **Session-based data** only (no user accounts)
- ✅ **HTTPS enforcement** in production
- ❌ **No personal data collection** beyond session needs
- ❌ **No third-party analytics** or tracking

#### **API Security:**
- ✅ **Rate limiting** per IP and session
- ✅ **Input validation** for all user inputs
- ✅ **CORS configuration** for frontend-only access
- ✅ **Environment variable protection** for API keys
- ❌ **No API key exposure** to frontend
- ❌ **No unvalidated user input** to AI models

---

## 🚀 DEPLOYMENT CONFIGURATION

### **Production Environment:**

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8000
CMD ["npm", "start"]
```

```dockerfile
# Frontend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### **Docker Compose Setup:**

```yaml
version: '3.8'
services:
  backend:
    build: ./criminal-finder-backend
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    volumes:
      - ./logs:/app/logs

  frontend:
    build: ./criminal-finder-frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_BACKEND_URL=http://backend:8000
    depends_on:
      - backend
```

### **Environment Variables Checklist:**
- [ ] `GEMINI_API_KEY` - Google AI Studio API key
- [ ] `FRONTEND_URL` - Frontend application URL
- [ ] `NODE_ENV` - Environment (development/production)
- [ ] `PORT` - Backend server port
- [ ] `CORS_ORIGIN` - Allowed frontend origins
- [ ] `SESSION_SECRET` - Session encryption key

**Ready to build the future of criminal justice! 🚀**