import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import express from 'express';
import cors from 'cors';
import { GeminiLiveService } from './src/services/geminiLiveService';
import { GeminiImageService } from './src/services/geminiImageService';
import { createRateLimiters, RateLimitCleanupService } from './src/services/rateLimitService';
import { SocketHandlers } from './src/handlers/socketHandlers';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const app = express();
const server = createServer(app);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  methods: ["GET", "POST"],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      geminiLive: 'active',
      geminiImage: 'active',
      socketIO: 'active'
    }
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  const geminiLive = new GeminiLiveService();
  const geminiImage = new GeminiImageService();
  const rateLimiters = createRateLimiters();

  res.json({
    status: 'running',
    activeConnections: geminiLive.getActiveSessionsCount(),
    rateLimits: {
      live: rateLimiters.geminiLive.getUsageStats(),
      image: rateLimiters.geminiImage.getUsageStats()
    },
    imageCache: geminiImage.getCacheStats()
  });
});

// Initialize Socket.IO
const io = new SocketIOServer(server, {
  cors: corsOptions,
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000
});

// Initialize services
const geminiLive = new GeminiLiveService();
const geminiImage = new GeminiImageService();
const rateLimiters = createRateLimiters();

// Set up socket handlers
const socketHandlers = new SocketHandlers({
  geminiLive,
  geminiImage,
  liveLimiter: rateLimiters.geminiLive,
  imageLimiter: rateLimiters.geminiImage
});

socketHandlers.setupHandlers(io);

// Start rate limit cleanup service
const cleanupService = new RateLimitCleanupService([
  rateLimiters.geminiLive,
  rateLimiters.geminiImage
]);
cleanupService.startCleanup();

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  cleanupService.stopCleanup();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  cleanupService.stopCleanup();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Start the server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Criminal Finder Backend Server running on port ${PORT}`);
  console.log(`📡 Socket.IO server initialized`);
  console.log(`🔗 Frontend should connect to: http://localhost:${PORT}`);
  console.log(`🌐 CORS enabled for: ${process.env.CORS_ORIGIN || "http://localhost:3000"}`);
  
  // Log environment status
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 Gemini API Key: ${process.env.GEMINI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`⚡ Rate Limits - Live: ${process.env.GEMINI_LIVE_LIMIT || 100}, Image: ${process.env.GEMINI_IMAGE_LIMIT || 300}`);
});

export { io, server };
