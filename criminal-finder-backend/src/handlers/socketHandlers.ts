import { Server as SocketIOServer, Socket } from 'socket.io';
import { GeminiLiveService } from '../services/geminiLiveService';
import { GeminiImageService } from '../services/geminiImageService';
import { RateLimitService } from '../services/rateLimitService';

export interface SocketHandlersConfig {
  geminiLive: GeminiLiveService;
  geminiImage: GeminiImageService;
  liveLimiter: RateLimitService;
  imageLimiter: RateLimitService;
}

export class SocketHandlers {
  private geminiLive: GeminiLiveService;
  private geminiImage: GeminiImageService;
  private liveLimiter: RateLimitService;
  private imageLimiter: RateLimitService;

  constructor(config: SocketHandlersConfig) {
    this.geminiLive = config.geminiLive;
    this.geminiImage = config.geminiImage;
    this.liveLimiter = config.liveLimiter;
    this.imageLimiter = config.imageLimiter;
  }

  public setupHandlers(io: SocketIOServer): void {
    // Set the Socket.IO instance for services
    this.geminiLive.setSocketIO(io);

    io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Handle detective session start
      socket.on('start-detective-session', async () => {
        try {
          console.log(`Starting detective session for ${socket.id}`);
          await this.geminiLive.startDetectiveSession(socket.id);
          socket.emit('detective-session-started', { sessionId: socket.id });
        } catch (error) {
          console.error('Error starting detective session:', error);
          socket.emit('error', {
            message: 'Failed to start detective session',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle voice input from witness
      socket.on('witness-voice-input', async (data: {
        audioData: string;
        mimeType: string;
      }) => {
        try {
          // Check rate limit
          const limitStatus = await this.liveLimiter.checkLimit(socket.id);
          if (!limitStatus.allowed) {
            socket.emit('rate-limit-exceeded', {
              service: 'voice-input',
              message: 'Rate limit exceeded for voice input',
              remainingRequests: limitStatus.remainingRequests,
              resetTime: limitStatus.resetTime
            });
            return;
          }

          // Process voice input
          await this.geminiLive.processVoiceInput({
            audioData: data.audioData,
            mimeType: data.mimeType,
            socketId: socket.id
          });

          // Emit rate limit status
          socket.emit('rate-limit-status', {
            service: 'voice-input',
            remainingRequests: limitStatus.remainingRequests,
            resetTime: limitStatus.resetTime
          });

        } catch (error) {
          console.error('Error processing voice input:', error);
          socket.emit('error', { 
            message: 'Failed to process voice input',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle criminal face generation request
      socket.on('generate-criminal-face', async (data: {
        description: string;
      }) => {
        try {
          // Check rate limit
          const limitStatus = await this.imageLimiter.checkLimit(socket.id);
          if (!limitStatus.allowed) {
            socket.emit('rate-limit-exceeded', {
              service: 'image-generation',
              message: 'Rate limit exceeded for image generation',
              remainingRequests: limitStatus.remainingRequests,
              resetTime: limitStatus.resetTime
            });
            return;
          }

          socket.emit('image-generation-started');

          const result = await this.geminiImage.generateCriminalFace({
            description: data.description,
            socketId: socket.id
          });

          socket.emit('criminal-face-generated', {
            imageData: result.imageData,
            mimeType: result.mimeType,
            description: result.description,
            timestamp: result.timestamp,
            textResponse: result.textResponse
          });

          // Emit rate limit status
          socket.emit('rate-limit-status', {
            service: 'image-generation',
            remainingRequests: limitStatus.remainingRequests,
            resetTime: limitStatus.resetTime
          });

        } catch (error) {
          console.error('Error generating criminal face:', error);
          socket.emit('error', { 
            message: 'Failed to generate criminal face',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle image editing request
      socket.on('edit-criminal-face', async (data: {
        baseImageData: string;
        editInstruction: string;
      }) => {
        try {
          // Check rate limit
          const limitStatus = await this.imageLimiter.checkLimit(socket.id);
          if (!limitStatus.allowed) {
            socket.emit('rate-limit-exceeded', {
              service: 'image-editing',
              message: 'Rate limit exceeded for image editing',
              remainingRequests: limitStatus.remainingRequests,
              resetTime: limitStatus.resetTime
            });
            return;
          }

          socket.emit('image-editing-started');

          const result = await this.geminiImage.editCriminalFace({
            baseImageData: data.baseImageData,
            editInstruction: data.editInstruction,
            socketId: socket.id
          });

          socket.emit('criminal-face-edited', {
            imageData: result.imageData,
            mimeType: result.mimeType,
            editInstruction: data.editInstruction,
            timestamp: result.timestamp,
            textResponse: result.textResponse
          });

          // Emit rate limit status
          socket.emit('rate-limit-status', {
            service: 'image-editing',
            remainingRequests: limitStatus.remainingRequests,
            resetTime: limitStatus.resetTime
          });

        } catch (error) {
          console.error('Error editing criminal face:', error);
          socket.emit('error', { 
            message: 'Failed to edit criminal face',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle multiple angles generation
      socket.on('generate-multiple-angles', async (data: {
        description: string;
      }) => {
        try {
          // Check rate limit (this will use 3 requests)
          const limitStatus = await this.imageLimiter.checkLimit(socket.id);
          if (limitStatus.remainingRequests < 3) {
            socket.emit('rate-limit-exceeded', {
              service: 'multiple-angles',
              message: 'Insufficient requests remaining for multiple angles generation',
              remainingRequests: limitStatus.remainingRequests,
              resetTime: limitStatus.resetTime
            });
            return;
          }

          socket.emit('multiple-angles-generation-started');

          const results = await this.geminiImage.generateMultipleAngles(
            data.description,
            socket.id
          );

          socket.emit('multiple-angles-generated', {
            results: results.map(result => ({
              imageData: result.imageData,
              mimeType: result.mimeType,
              description: result.description,
              timestamp: result.timestamp
            }))
          });

        } catch (error) {
          console.error('Error generating multiple angles:', error);
          socket.emit('error', { 
            message: 'Failed to generate multiple angles',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle summary generation request
      socket.on('generate-summary', async (data: {
        conversationHistory: string[];
        imageDescriptions: string[];
      }) => {
        try {
          socket.emit('summary-generation-started');

          const summary = await this.geminiImage.generateSummaryReport(
            data.conversationHistory,
            data.imageDescriptions
          );

          socket.emit('summary-generated', {
            summary,
            timestamp: Date.now()
          });

        } catch (error) {
          console.error('Error generating summary:', error);
          socket.emit('error', { 
            message: 'Failed to generate summary',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle get image history request
      socket.on('get-image-history', () => {
        try {
          const history = this.geminiImage.getImageHistory(socket.id);
          socket.emit('image-history', { history });
        } catch (error) {
          console.error('Error getting image history:', error);
          socket.emit('error', { 
            message: 'Failed to get image history',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle session status request
      socket.on('get-session-status', () => {
        try {
          const isActive = this.geminiLive.isSessionActive(socket.id);
          const liveUsage = this.liveLimiter.getCurrentUsage(socket.id);
          const imageUsage = this.imageLimiter.getCurrentUsage(socket.id);
          
          socket.emit('session-status', {
            isActive,
            liveUsage,
            imageUsage,
            liveRemaining: this.liveLimiter.getRemainingRequests(socket.id),
            imageRemaining: this.imageLimiter.getRemainingRequests(socket.id)
          });
        } catch (error) {
          console.error('Error getting session status:', error);
          socket.emit('error', { 
            message: 'Failed to get session status',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      // Handle disconnect
      socket.on('disconnect', async () => {
        console.log(`Client disconnected: ${socket.id}`);
        
        try {
          // Clean up detective session
          await this.geminiLive.endSession(socket.id);
          
          // Clear image cache
          this.geminiImage.clearImageCache(socket.id);
          
          console.log(`Cleanup completed for socket: ${socket.id}`);
        } catch (error) {
          console.error('Error during disconnect cleanup:', error);
        }
      });

      // Handle end session request
      socket.on('end-detective-session', async () => {
        try {
          await this.geminiLive.endSession(socket.id);
          socket.emit('detective-session-ended');
        } catch (error) {
          console.error('Error ending detective session:', error);
          socket.emit('error', { 
            message: 'Failed to end detective session',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });
    });

    console.log('Socket.IO handlers set up successfully');
  }
}
