// Core application types
export interface Case {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'pending' | 'closed' | 'archived';
  createdAt: string;
  updatedAt: string;
  images: string[];
  evidence: Evidence[];
  transcription?: Transcription[];
}

export interface Evidence {
  id: string;
  type: 'image' | 'audio' | 'text' | 'document';
  content: string;
  description?: string;
  timestamp: string;
}

export interface Transcription {
  id: string;
  speaker: 'detective' | 'witness' | 'ai';
  message: string;
  timestamp: string;
  audioData?: string;
  images?: string[];
}

// Voice recognition types
export interface VoiceRecognitionState {
  isListening: boolean;
  isProcessing: boolean;
  error: string | null;
  transcript: string;
  confidence: number;
}

export interface AudioVisualizerData {
  frequencies: Uint8Array;
  amplitude: number;
  isActive: boolean;
}

// Socket.io types
export interface SocketResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface DetectiveResponse {
  text: string;
  audioData?: string;
  shouldGenerateImage: boolean;
  conversationContext: string;
  confidence: number;
}

export interface ImageGenerationRequest {
  description: string;
  style?: 'realistic' | 'sketch' | 'composite';
  angle?: 'front' | 'profile' | 'three-quarter';
  modifications?: string[];
}

export interface GeneratedImage {
  id: string;
  imageData: string;
  mimeType: string;
  description: string;
  angle: string;
  timestamp: string;
}

// UI Component types
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'elevated';
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
