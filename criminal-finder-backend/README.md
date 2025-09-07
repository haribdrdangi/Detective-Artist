# Criminal Finder MVP Backend

Backend server for the Criminal Finder AI project - a real-time interrogation system using Gemini Live API for AI detective conversations and Gemini Flash Image API for criminal face generation.

## 🚀 Features

- **Gemini Live Integration**: Real-time voice conversations with AI detective
- **Criminal Face Generation**: AI-powered suspect image creation using Gemini Flash Image
- **WebSocket Communication**: Real-time bidirectional communication with frontend
- **Rate Limiting**: Built-in API usage limits (100 Live requests, 300 Image requests)
- **Multiple Viewing Angles**: Generate front, profile, and 3/4 view images
- **Image Editing**: Real-time face modifications based on witness feedback
- **Session Management**: Automatic cleanup and session handling
- **Professional Reports**: Generate comprehensive police reports

## 🛠️ Technology Stack

- **Backend**: Node.js + Express.js + Socket.io
- **AI Models**:
  - Gemini 2.5 Live (Detective conversations)
  - Gemini 2.5 Flash Image (Face generation)
- **Real-time**: WebSocket/Socket.io
- **Language**: TypeScript
- **Framework**: Next.js 14

## 📋 Prerequisites

- Node.js >= 18.18.0 (recommended: >= 20.0.0)
- npm or yarn
- Gemini API Key from Google AI Studio

## 🔧 Installation

1. **Clone and navigate to the project:**
   ```bash
   cd criminal-finder-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure your environment variables in `.env.local`:**
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3001
   CORS_ORIGIN=http://localhost:3000
   ```

## 🚀 Running the Server

### Development Mode (with auto-reload):
```bash
npm run server:dev
```

### Production Mode:
```bash
npm run server
```

### Next.js Development (API routes only):
```bash
npm run dev
```
