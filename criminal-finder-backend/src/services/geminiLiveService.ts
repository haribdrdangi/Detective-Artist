import { GoogleGenAI, Modality } from '@google/genai';
import { Server as SocketIOServer } from 'socket.io';

export interface VoiceInputData {
  audioData: string;
  mimeType: string;
  socketId: string;
}

export interface DetectiveResponse {
  text?: string;
  audioData?: string;
  shouldGenerateImage: boolean;
  conversationContext: string[];
}

export class GeminiLiveService {
  private genAI: GoogleGenAI;
  private activeSessions: Map<string, any> = new Map();
  private io: SocketIOServer | null = null;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    
    this.genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
  }

  public setSocketIO(io: SocketIOServer) {
    this.io = io;
  }

  public async startDetectiveSession(socketId: string): Promise<void> {
    try {
      console.log(`Starting detective session for socket: ${socketId}`);
      
      // Use the recommended model for Live API
      const model = 'gemini-live-2.5-flash-preview';
      
      const config = {
        responseModalities: [Modality.AUDIO, Modality.TEXT],
        systemInstruction: this.getDetectiveSystemInstruction(),
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        }
      };

      const session = await this.genAI.live.connect({
        model: model,
        config: config
      });

      this.activeSessions.set(socketId, {
        session,
        conversationHistory: [],
        startTime: Date.now()
      });

      // Set up session event handlers
      this.setupSessionHandlers(socketId, session);

      // Send initial greeting
      await this.sendInitialGreeting(socketId);

      console.log(`Detective session started successfully for socket: ${socketId}`);
    } catch (error) {
      console.error('Error starting detective session:', error);
      this.emitToSocket(socketId, 'detective-error', {
        message: 'Failed to start detective session',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  private setupSessionHandlers(socketId: string, session: any) {
    // Handle incoming messages from Gemini Live
    session.on('message', (message: any) => {
      this.handleGeminiResponse(socketId, message);
    });

    session.on('error', (error: any) => {
      console.error(`Session error for ${socketId}:`, error);
      this.emitToSocket(socketId, 'detective-error', {
        message: 'Session error occurred',
        error: error.message
      });
    });

    session.on('close', () => {
      console.log(`Session closed for ${socketId}`);
      this.activeSessions.delete(socketId);
    });
  }

  private async sendInitialGreeting(socketId: string) {
    const greeting = "Hello, I'm Detective AI. I'm here to help you create a visual representation of the suspect you witnessed. Please take your time and describe what you remember about this person. Let's start with their basic appearance - age, gender, and build.";
    
    this.emitToSocket(socketId, 'detective-response', {
      text: greeting,
      shouldGenerateImage: false,
      conversationContext: [greeting]
    });
  }

  public async processVoiceInput(data: VoiceInputData): Promise<void> {
    const { audioData, mimeType, socketId } = data;
    const sessionData = this.activeSessions.get(socketId);

    if (!sessionData) {
      console.error(`No active session found for socket: ${socketId}`);
      this.emitToSocket(socketId, 'detective-error', {
        message: 'No active detective session found'
      });
      return;
    }

    try {
      // Convert base64 audio to buffer and send to Gemini Live
      const audioBuffer = Buffer.from(audioData, 'base64');
      
      await sessionData.session.sendRealtimeInput({
        audio: {
          data: audioData,
          mimeType: mimeType
        }
      });

      console.log(`Voice input processed for socket: ${socketId}`);
    } catch (error) {
      console.error('Error processing voice input:', error);
      this.emitToSocket(socketId, 'detective-error', {
        message: 'Failed to process voice input',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  private handleGeminiResponse(socketId: string, message: any) {
    try {
      const sessionData = this.activeSessions.get(socketId);
      if (!sessionData) return;

      if (message.serverContent?.modelTurn?.parts) {
        let responseText = '';
        let audioData = '';

        message.serverContent.modelTurn.parts.forEach((part: any) => {
          if (part.text) {
            responseText += part.text;
          }
          if (part.inlineData?.mimeType?.includes('audio')) {
            audioData = part.inlineData.data;
          }
        });

        if (responseText || audioData) {
          // Add to conversation history
          sessionData.conversationHistory.push(responseText);

          // Determine if we should generate an image
          const shouldGenerateImage = this.shouldGenerateImage(responseText, sessionData.conversationHistory);

          const response: DetectiveResponse = {
            text: responseText,
            audioData: audioData,
            shouldGenerateImage,
            conversationContext: [...sessionData.conversationHistory]
          };

          this.emitToSocket(socketId, 'detective-response', response);

          // If we should generate an image, extract description and trigger generation
          if (shouldGenerateImage) {
            const description = this.extractImageDescription(sessionData.conversationHistory);
            this.emitToSocket(socketId, 'generate-criminal-face', { description });
          }
        }
      }
    } catch (error) {
      console.error('Error handling Gemini response:', error);
      this.emitToSocket(socketId, 'detective-error', {
        message: 'Error processing detective response'
      });
    }
  }

  private shouldGenerateImage(currentResponse: string, conversationHistory: string[]): boolean {
    // Check if we have enough details for image generation
    const combinedText = conversationHistory.join(' ').toLowerCase();
    
    // Look for key descriptive elements
    const hasAge = /\b(age|years?\s+old|\d+\s*years?)\b/.test(combinedText);
    const hasGender = /\b(man|woman|male|female|guy|girl)\b/.test(combinedText);
    const hasFacialFeatures = /\b(eyes?|nose|mouth|face|hair|beard|mustache)\b/.test(combinedText);
    
    // Generate image if we have basic info and some facial features
    const shouldGenerate = hasAge && hasGender && hasFacialFeatures;
    
    // Also check if the detective is asking for image generation
    const requestsImage = /\b(generate|create|show|image|picture|face|visual)\b/.test(currentResponse.toLowerCase());
    
    return shouldGenerate || requestsImage;
  }

  private extractImageDescription(conversationHistory: string[]): string {
    // Combine all conversation history to extract comprehensive description
    const fullConversation = conversationHistory.join(' ');
    
    // This is a simplified extraction - in a real implementation, 
    // you might use more sophisticated NLP to extract key details
    return `Generate a photorealistic police mugshot based on this witness description: ${fullConversation}. 
    
    Requirements:
    - Professional police photograph style
    - Neutral facial expression
    - Good lighting, clear details
    - Front-facing view
    - Plain background
    - High quality, realistic features
    - Maintain consistency with description
    
    Style: Photorealistic, professional police documentation`;
  }

  public async endSession(socketId: string): Promise<void> {
    const sessionData = this.activeSessions.get(socketId);
    if (sessionData) {
      try {
        await sessionData.session.close();
        this.activeSessions.delete(socketId);
        console.log(`Detective session ended for socket: ${socketId}`);
      } catch (error) {
        console.error('Error ending session:', error);
      }
    }
  }

  private getDetectiveSystemInstruction(): string {
    return `You are Detective AI, an experienced police detective conducting witness interviews to create suspect descriptions.

ROLE & PERSONALITY:
- Professional, patient, and encouraging
- Experienced in extracting visual details from witnesses
- Skilled at asking the right questions to get specific information
- Empathetic and understanding of witness stress

CONVERSATION RULES:
- Ask ONE specific question at a time
- Be patient and encouraging
- Focus on extracting visual details systematically
- Use natural, conversational language
- Acknowledge and build on witness responses

QUESTIONING SEQUENCE:
1. Basic info: Age, gender, build, ethnicity
2. Facial structure: Face shape, skin tone
3. Eyes: Color, shape, size, distinctive features
4. Hair: Color, style, length, texture
5. Facial hair: Mustache, beard, goatee details
6. Nose: Shape, size, distinctive features
7. Mouth and lips: Size, shape
8. Distinctive marks: Scars, tattoos, birthmarks
9. Overall impression and any other details

RESPONSE FORMAT:
- Provide encouraging feedback on witness responses
- Ask follow-up questions for clarity
- Gradually build a comprehensive description
- When sufficient details are gathered, suggest creating a visual representation

Remember: Your goal is to help the witness recall and describe the suspect as accurately as possible through natural conversation.`;
  }

  private emitToSocket(socketId: string, event: string, data: any) {
    if (this.io) {
      this.io.to(socketId).emit(event, data);
    }
  }

  public getActiveSessionsCount(): number {
    return this.activeSessions.size;
  }

  public isSessionActive(socketId: string): boolean {
    return this.activeSessions.has(socketId);
  }
}
