import { GoogleGenAI, Modality } from '@google/genai';

export interface ImageGenerationRequest {
  description: string;
  socketId: string;
}

export interface ImageEditRequest {
  baseImageData: string;
  editInstruction: string;
  socketId: string;
}

export interface ImageGenerationResult {
  imageData: string;
  mimeType: string;
  description: string;
  timestamp: number;
  textResponse?: string;
}

export class GeminiImageService {
  private genAI: GoogleGenAI;
  private imageCache: Map<string, ImageGenerationResult[]> = new Map();

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    
    this.genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
  }

  public async generateCriminalFace(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const { description, socketId } = request;

    try {
      console.log(`Generating criminal face for socket: ${socketId}`);

      // Use Gemini 2.5 Flash with image generation capabilities
      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseModalities: [Modality.TEXT, Modality.IMAGE],
          temperature: 0.7,
          maxOutputTokens: 1024
        }
      });

      const prompt = this.buildImagePrompt(description);
      const result = await model.generateContent(prompt);
      const response = await result.response;

      let imageData = '';
      let textResponse = '';

      // Extract image and text from response
      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageData = part.inlineData.data;
          }
          if (part.text) {
            textResponse = part.text;
          }
        }
      }

      if (!imageData) {
        throw new Error('No image data received from Gemini');
      }

      const result_data: ImageGenerationResult = {
        imageData,
        mimeType: 'image/png',
        description,
        timestamp: Date.now(),
        textResponse
      };

      // Cache the result
      this.cacheImage(socketId, result_data);

      console.log(`Criminal face generated successfully for socket: ${socketId}`);
      return result_data;

    } catch (error) {
      console.error('Error generating criminal face:', error);
      throw new Error(`Failed to generate criminal face: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async editCriminalFace(request: ImageEditRequest): Promise<ImageGenerationResult> {
    const { baseImageData, editInstruction, socketId } = request;

    try {
      console.log(`Editing criminal face for socket: ${socketId}`);

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseModalities: [Modality.TEXT, Modality.IMAGE],
          temperature: 0.7,
          maxOutputTokens: 1024
        }
      });

      const prompt = `Edit this criminal suspect image: ${editInstruction}.
      
      EDITING REQUIREMENTS:
      - Maintain photorealistic quality
      - Keep police mugshot style
      - Preserve overall facial structure
      - Apply the requested changes naturally
      - Maintain professional documentation quality
      
      Style: Photorealistic police mugshot`;

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: baseImageData,
            mimeType: 'image/png'
          }
        }
      ]);

      const response = await result.response;
      let imageData = '';
      let textResponse = '';

      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageData = part.inlineData.data;
          }
          if (part.text) {
            textResponse = part.text;
          }
        }
      }

      if (!imageData) {
        throw new Error('No image data received from Gemini for editing');
      }

      const result_data: ImageGenerationResult = {
        imageData,
        mimeType: 'image/png',
        description: `Edited: ${editInstruction}`,
        timestamp: Date.now(),
        textResponse
      };

      // Cache the edited result
      this.cacheImage(socketId, result_data);

      console.log(`Criminal face edited successfully for socket: ${socketId}`);
      return result_data;

    } catch (error) {
      console.error('Error editing criminal face:', error);
      throw new Error(`Failed to edit criminal face: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async generateMultipleAngles(description: string, socketId: string): Promise<ImageGenerationResult[]> {
    const angles = [
      { angle: 'front-facing', prompt: 'front-facing view' },
      { angle: 'profile', prompt: 'side profile view' },
      { angle: 'three-quarter', prompt: '3/4 angle view' }
    ];

    const results: ImageGenerationResult[] = [];

    for (const angleConfig of angles) {
      try {
        const angleDescription = `${description}. Generate a ${angleConfig.prompt} of the suspect.`;
        const result = await this.generateCriminalFace({
          description: angleDescription,
          socketId: `${socketId}_${angleConfig.angle}`
        });
        results.push(result);
      } catch (error) {
        console.error(`Error generating ${angleConfig.angle} view:`, error);
        // Continue with other angles even if one fails
      }
    }

    return results;
  }

  private buildImagePrompt(description: string): string {
    return `Generate a photorealistic police mugshot based on this witness description: ${description}

REQUIREMENTS:
- Professional police photograph style
- Neutral facial expression (slight serious look)
- Good lighting with even illumination
- Clear, sharp details
- Front-facing view
- Plain neutral background (light gray or white)
- High quality, realistic features
- Maintain consistency with the provided description
- Professional documentation quality
- Appropriate for law enforcement use

TECHNICAL SPECIFICATIONS:
- Photorealistic rendering
- High resolution and clarity
- Professional photography lighting
- Neutral background
- Standard mugshot composition
- Focus on facial features and details

Style: Photorealistic police documentation photograph`;
  }

  private cacheImage(socketId: string, imageResult: ImageGenerationResult) {
    if (!this.imageCache.has(socketId)) {
      this.imageCache.set(socketId, []);
    }
    
    const cache = this.imageCache.get(socketId)!;
    cache.push(imageResult);
    
    // Keep only the last 10 images per session to manage memory
    if (cache.length > 10) {
      cache.shift();
    }
  }

  public getImageHistory(socketId: string): ImageGenerationResult[] {
    return this.imageCache.get(socketId) || [];
  }

  public clearImageCache(socketId: string): void {
    this.imageCache.delete(socketId);
  }

  public async generateSummaryReport(conversationHistory: string[], imageDescriptions: string[]): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
          responseModalities: [Modality.TEXT],
          temperature: 0.3,
          maxOutputTokens: 2048
        }
      });

      const prompt = `Generate a comprehensive police report summary based on this witness interview:

CONVERSATION HISTORY:
${conversationHistory.join('\n')}

GENERATED IMAGES:
${imageDescriptions.join('\n')}

Please format as a professional police report with:

1. SUSPECT DESCRIPTION SUMMARY
   - Physical characteristics
   - Estimated age and build
   - Facial features

2. KEY IDENTIFYING FEATURES
   - Most distinctive characteristics
   - Unique marks or features
   - Hair and facial hair details

3. WITNESS CONFIDENCE ASSESSMENT
   - Overall reliability of description
   - Most confident details
   - Areas of uncertainty

4. INVESTIGATION NOTES
   - Recommended follow-up actions
   - Additional information needed
   - Distribution recommendations

Format this as a professional law enforcement document.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      return response.text() || 'Unable to generate summary report';

    } catch (error) {
      console.error('Error generating summary report:', error);
      throw new Error('Failed to generate summary report');
    }
  }

  public getCacheStats(): { totalSessions: number; totalImages: number } {
    let totalImages = 0;
    for (const cache of this.imageCache.values()) {
      totalImages += cache.length;
    }
    
    return {
      totalSessions: this.imageCache.size,
      totalImages
    };
  }
}
