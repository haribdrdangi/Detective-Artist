'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { VoiceRecognitionState } from '@/types';

interface UseVoiceRecognitionOptions {
  continuous?: boolean;
  interimResults?: boolean;
  language?: string;
  onResult?: (transcript: string, confidence: number) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

interface UseVoiceRecognitionReturn extends VoiceRecognitionState {
  startListening: () => Promise<void>;
  stopListening: () => void;
  isSupported: boolean;
  mediaStream: MediaStream | null;
}

export const useVoiceRecognition = (options: UseVoiceRecognitionOptions = {}): UseVoiceRecognitionReturn => {
  const {
    continuous = true,
    interimResults = true,
    language = 'en-US',
    onResult,
    onError,
    onStart,
    onEnd,
  } = options;

  const [state, setState] = useState<VoiceRecognitionState>({
    isListening: false,
    isProcessing: false,
    error: null,
    transcript: '',
    confidence: 0,
  });

  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const initializeRecognition = useCallback(() => {
    if (!isSupported) return null;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = language;

    recognition.onstart = () => {
      setState(prev => ({ ...prev, isListening: true, error: null }));
      onStart?.();
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      let maxConfidence = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence;

        if (result.isFinal) {
          finalTranscript += transcript;
          maxConfidence = Math.max(maxConfidence, confidence);
        } else {
          interimTranscript += transcript;
        }
      }

      const fullTranscript = finalTranscript || interimTranscript;
      const finalConfidence = finalTranscript ? maxConfidence : 0;

      setState(prev => ({
        ...prev,
        transcript: fullTranscript,
        confidence: finalConfidence,
      }));

      if (finalTranscript && onResult) {
        onResult(finalTranscript, finalConfidence);
      }
    };

    recognition.onerror = (event) => {
      const errorMessage = `Speech recognition error: ${event.error}`;
      setState(prev => ({
        ...prev,
        error: errorMessage,
        isListening: false,
      }));
      onError?.(errorMessage);
    };

    recognition.onend = () => {
      setState(prev => ({ ...prev, isListening: false }));
      onEnd?.();
    };

    return recognition;
  }, [continuous, interimResults, language, onResult, onError, onStart, onEnd, isSupported]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      const error = 'Speech recognition is not supported in this browser';
      setState(prev => ({ ...prev, error }));
      onError?.(error);
      return;
    }

    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMediaStream(stream);

      // Initialize and start recognition
      if (!recognitionRef.current) {
        recognitionRef.current = initializeRecognition();
      }

      if (recognitionRef.current) {
        setState(prev => ({ ...prev, isProcessing: true, error: null }));
        recognitionRef.current.start();
        setState(prev => ({ ...prev, isProcessing: false }));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to access microphone';
      setState(prev => ({
        ...prev,
        error: errorMessage,
        isProcessing: false,
        isListening: false,
      }));
      onError?.(errorMessage);
    }
  }, [isSupported, initializeRecognition, onError]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }

    setState(prev => ({
      ...prev,
      isListening: false,
      isProcessing: false,
    }));
  }, [mediaStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    ...state,
    startListening,
    stopListening,
    isSupported,
    mediaStream,
  };
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
