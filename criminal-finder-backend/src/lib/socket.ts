'use client';

import { io, Socket } from 'socket.io-client';
import { SOCKET_EVENTS } from './constants';

class SocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(url: string = 'http://localhost:3001'): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupEventListeners();
    return this.socket;
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to Criminal Finder backend');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from backend:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Reconnected after', attemptNumber, 'attempts');
      this.reconnectAttempts = 0;
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emit(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

// Singleton instance
export const socketManager = new SocketManager();

// Convenience functions
export const connectSocket = (url?: string) => socketManager.connect(url);
export const disconnectSocket = () => socketManager.disconnect();
export const emitEvent = (event: string, data?: any) => socketManager.emit(event, data);
export const onEvent = (event: string, callback: (...args: any[]) => void) => socketManager.on(event, callback);
export const offEvent = (event: string, callback?: (...args: any[]) => void) => socketManager.off(event, callback);
export const isSocketConnected = () => socketManager.isConnected();

// Criminal Finder specific functions
export const startVoiceRecording = () => {
  emitEvent('startVoiceRecording');
};

export const stopVoiceRecording = () => {
  emitEvent('stopVoiceRecording');
};

export const sendVoiceData = (audioData: ArrayBuffer) => {
  emitEvent(SOCKET_EVENTS.VOICE_DATA, { audioData });
};

export const generateCriminalFace = (description: string, options?: {
  style?: 'realistic' | 'sketch' | 'composite';
  angle?: 'front' | 'profile' | 'three-quarter';
}) => {
  emitEvent('generateCriminalFace', { description, ...options });
};

export const generateMultipleAngles = (description: string) => {
  emitEvent('generateMultipleAngles', { description });
};

export default socketManager;
