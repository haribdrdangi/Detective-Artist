'use client';

import { useEffect, useState, useCallback } from 'react';
import { socketManager, connectSocket, disconnectSocket, onEvent, offEvent } from '@/lib/socket';
import { SOCKET_EVENTS } from '@/lib/constants';
import { DetectiveResponse, GeneratedImage, SocketResponse } from '@/types';

interface UseSocketConnectionReturn {
  isConnected: boolean;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
  sendVoiceData: (audioData: ArrayBuffer) => void;
  generateImage: (description: string, options?: any) => void;
  onDetectiveResponse: (callback: (response: DetectiveResponse) => void) => void;
  onImageGenerated: (callback: (image: GeneratedImage) => void) => void;
  offDetectiveResponse: (callback: (response: DetectiveResponse) => void) => void;
  offImageGenerated: (callback: (image: GeneratedImage) => void) => void;
}

export const useSocketConnection = (autoConnect: boolean = true): UseSocketConnectionReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(() => {
    try {
      const socket = connectSocket();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    }
  }, []);

  const disconnect = useCallback(() => {
    disconnectSocket();
    setIsConnected(false);
  }, []);

  const sendVoiceData = useCallback((audioData: ArrayBuffer) => {
    if (!isConnected) {
      console.warn('Cannot send voice data: not connected');
      return;
    }
    socketManager.emit(SOCKET_EVENTS.VOICE_DATA, { audioData });
  }, [isConnected]);

  const generateImage = useCallback((description: string, options?: any) => {
    if (!isConnected) {
      console.warn('Cannot generate image: not connected');
      return;
    }
    socketManager.emit('generateCriminalFace', { description, ...options });
  }, [isConnected]);

  const onDetectiveResponse = useCallback((callback: (response: DetectiveResponse) => void) => {
    onEvent(SOCKET_EVENTS.DETECTIVE_RESPONSE, callback);
  }, []);

  const onImageGenerated = useCallback((callback: (image: GeneratedImage) => void) => {
    onEvent(SOCKET_EVENTS.IMAGE_GENERATED, callback);
  }, []);

  const offDetectiveResponse = useCallback((callback: (response: DetectiveResponse) => void) => {
    offEvent(SOCKET_EVENTS.DETECTIVE_RESPONSE, callback);
  }, []);

  const offImageGenerated = useCallback((callback: (image: GeneratedImage) => void) => {
    offEvent(SOCKET_EVENTS.IMAGE_GENERATED, callback);
  }, []);

  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      setError(null);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleError = (error: any) => {
      setError(error.message || 'Socket error occurred');
      setIsConnected(false);
    };

    // Set up event listeners
    onEvent(SOCKET_EVENTS.CONNECT, handleConnect);
    onEvent(SOCKET_EVENTS.DISCONNECT, handleDisconnect);
    onEvent(SOCKET_EVENTS.ERROR, handleError);

    // Auto-connect if requested
    if (autoConnect) {
      connect();
    }

    // Cleanup on unmount
    return () => {
      offEvent(SOCKET_EVENTS.CONNECT, handleConnect);
      offEvent(SOCKET_EVENTS.DISCONNECT, handleDisconnect);
      offEvent(SOCKET_EVENTS.ERROR, handleError);
      
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, connect, disconnect]);

  return {
    isConnected,
    error,
    connect,
    disconnect,
    sendVoiceData,
    generateImage,
    onDetectiveResponse,
    onImageGenerated,
    offDetectiveResponse,
    offImageGenerated,
  };
};
