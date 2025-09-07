'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import VoiceVisualizer from '@/components/voice/VoiceVisualizer';

export default function DetectivePage() {
  const [isListening, setIsListening] = useState(false);
  const [statusText, setStatusText] = useState('Tap to start voice interaction');
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [currentImage, setCurrentImage] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuB6npPPN8n6LjZQRAl3o6ohUH6RyHJz4NJdUhmWolbOE8oE0T35VKNFffF0gEcIca2eWxi-do8ilMxI7fF7PpfxaG8GraMS3kKgRA-wzQgrWHjhJApjglSVMLn_mrWS8eeTf6XYslEO_0lee3mvBShP9ZfVDQVD77A8YhcwGa6a9F50O1Su02dd4swt44inqeAIE0YogJncpre9cX6syqduP6ZroBpKhqCuiQro9Yirlcq_xZE_CKm8vWTloHO8kEGoTI7IKlqeqNr2');

  const handleMicToggle = async () => {
    if (!isListening) {
      await startListening();
    } else {
      await stopListening();
    }
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioStream(stream);
      setIsListening(true);
      setStatusText('Listening... Speak now');
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setStatusText('Microphone access denied');
    }
  };

  const stopListening = async () => {
    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
      setAudioStream(null);
    }
    setIsListening(false);
    setStatusText('Processing...');
    
    // Simulate processing delay
    setTimeout(() => {
      setStatusText('Tap to start voice interaction');
      generateNewImage();
    }, 1500);
  };

  const generateNewImage = () => {
    // Simulate image generation with different images
    const images = [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB6npPPN8n6LjZQRAl3o6ohUH6RyHJz4NJdUhmWolbOE8oE0T35VKNFffF0gEcIca2eWxi-do8ilMxI7fF7PpfxaG8GraMS3kKgRA-wzQgrWHjhJApjglSVMLn_mrWS8eeTf6XYslEO_0lee3mvBShP9ZfVDQVD77A8YhcwGa6a9F50O1Su02dd4swt44inqeAIE0YogJncpre9cX6syqduP6ZroBpKhqCuiQro9Yirlcq_xZE_CKm8vWTloHO8kEGoTI7IKlqeqNr2',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j'
    ];
    const randomImage = images[Math.floor(Math.random() * images.length)];
    setCurrentImage(randomImage);
  };

  const navigateToTranscription = () => {
    window.location.href = '/transcription';
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300">
              <span className="material-symbols-outlined text-gray-700">close</span>
            </button>
            <button 
              onClick={navigateToTranscription}
              className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300"
            >
              <span className="material-symbols-outlined text-gray-700">transcription</span>
            </button>
          </div>
          
          <div className="text-center">
            <h1 className="text-xl font-medium text-gray-800">Detective Artist AI</h1>
            <p className="text-sm text-gray-600">Voice-Powered Criminal Identification</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300">
              <span className="material-symbols-outlined text-gray-700">settings</span>
            </button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Voice Interaction Panel */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <Card variant="glass" className="p-8 text-center">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                Voice Detective Interface
              </h2>
              
              <div className="mb-8">
                <VoiceVisualizer 
                  isActive={isListening} 
                  audioStream={audioStream || undefined}
                  className="mb-6"
                />
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleMicToggle}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isListening 
                      ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30' 
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30'
                  }`}
                >
                  <span className="material-symbols-outlined text-white text-3xl">
                    {isListening ? 'stop' : 'mic'}
                  </span>
                </motion.button>
              </div>
              
              <p className="text-gray-600 text-sm">{statusText}</p>
            </Card>
          </motion.div>

          {/* Generated Image Panel */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card variant="elevated" className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Suspect</h3>
              <div className="relative rounded-xl overflow-hidden">
                <motion.img
                  key={currentImage}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  src={currentImage}
                  alt="Generated suspect"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium">AI Generated Suspect</p>
                </div>
              </div>
              
              <div className="mt-4 flex space-x-2">
                <Button size="sm" variant="secondary" className="flex-1">
                  Refine
                </Button>
                <Button size="sm" variant="primary" className="flex-1">
                  Generate More
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
