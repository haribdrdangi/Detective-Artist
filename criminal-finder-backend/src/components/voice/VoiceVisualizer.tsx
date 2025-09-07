'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { VOICE_CONFIG } from '@/lib/constants';

interface VoiceVisualizerProps {
  isActive: boolean;
  audioStream?: MediaStream;
  className?: string;
}

const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({
  isActive,
  audioStream,
  className = '',
}) => {
  const [frequencies, setFrequencies] = useState<number[]>(new Array(VOICE_CONFIG.barCount).fill(0));
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (isActive && audioStream) {
      initializeAudioContext();
    } else {
      cleanup();
    }

    return cleanup;
  }, [isActive, audioStream]);

  const initializeAudioContext = async () => {
    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      analyserRef.current.fftSize = VOICE_CONFIG.fftSize;
      analyserRef.current.smoothingTimeConstant = VOICE_CONFIG.smoothingTimeConstant;
      analyserRef.current.minDecibels = VOICE_CONFIG.minDecibels;
      analyserRef.current.maxDecibels = VOICE_CONFIG.maxDecibels;

      if (audioStream) {
        const source = audioContextRef.current.createMediaStreamSource(audioStream);
        source.connect(analyserRef.current);
        startVisualization();
      }
    } catch (error) {
      console.error('Error initializing audio context:', error);
      // Fallback to CSS animation
      setFrequencies(new Array(VOICE_CONFIG.barCount).fill(0.5));
    }
  };

  const startVisualization = () => {
    const updateFrequencies = () => {
      if (!analyserRef.current) return;

      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      // Sample frequencies for visualization bars
      const step = Math.floor(bufferLength / VOICE_CONFIG.barCount);
      const newFrequencies = [];
      
      for (let i = 0; i < VOICE_CONFIG.barCount; i++) {
        const start = i * step;
        const end = start + step;
        let sum = 0;
        
        for (let j = start; j < end && j < bufferLength; j++) {
          sum += dataArray[j];
        }
        
        const average = sum / step;
        newFrequencies.push(average / 255); // Normalize to 0-1
      }

      setFrequencies(newFrequencies);
      animationFrameRef.current = requestAnimationFrame(updateFrequencies);
    };

    updateFrequencies();
  };

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    
    audioContextRef.current = null;
    analyserRef.current = null;
  };

  return (
    <div className={`flex items-end justify-center space-x-1 h-16 ${className}`}>
      {frequencies.map((frequency, index) => (
        <motion.div
          key={index}
          className="bg-indigo-500 rounded-full"
          style={{
            width: '4px',
            minHeight: '8px',
          }}
          animate={{
            height: isActive ? `${Math.max(8, frequency * 64)}px` : '8px',
            opacity: isActive ? 0.8 + frequency * 0.2 : 0.3,
          }}
          transition={{
            duration: 0.1,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
};

export default VoiceVisualizer;
