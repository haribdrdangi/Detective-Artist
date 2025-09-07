'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface Message {
  id: string;
  speaker: 'detective' | 'witness' | 'ai';
  content: string;
  timestamp: string;
  images?: string[];
}

export default function TranscriptionPage() {
  const [messages] = useState<Message[]>([
    {
      id: '1',
      speaker: 'detective',
      content: 'Can you describe the person you saw near the record store?',
      timestamp: '14:32',
    },
    {
      id: '2',
      speaker: 'witness',
      content: 'She was young, maybe early 20s. Had this distinctive tattoo on her wrist - looked like a music note. She was wearing an old digital watch, kind of vintage looking.',
      timestamp: '14:33',
    },
    {
      id: '3',
      speaker: 'ai',
      content: 'Generating images based on your description...',
      timestamp: '14:34',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuB6npPPN8n6LjZQRAl3o6ohUH6RyHJz4NJdUhmWolbOE8oE0T35VKNFffF0gEcIca2eWxi-do8ilMxI7fF7PpfxaG8GraMS3kKgRA-wzQgrWHjhJApjglSVMLn_mrWS8eeTf6XYslEO_0lee3mvBShP9ZfVDQVD77A8YhcwGa6a9F50O1Su02dd4swt44inqeAIE0YogJncpre9cX6syqduP6ZroBpKhqCuiQro9Yirlcq_xZE_CKm8vWTloHO8kEGoTI7IKlqeqNr2',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j'
      ]
    },
    {
      id: '4',
      speaker: 'witness',
      content: 'Yes! That watch looks exactly like what she was wearing. And she was humming something - a melody I\'d never heard before.',
      timestamp: '14:35',
    },
    {
      id: '5',
      speaker: 'ai',
      content: 'Generating final composite and rose image...',
      timestamp: '14:36',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j'
      ]
    }
  ]);

  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const MessageBubble: React.FC<{ message: Message; index: number }> = ({ message, index }) => {
    const isAI = message.speaker === 'ai';
    const isWitness = message.speaker === 'witness';
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className={`flex ${isWitness ? 'justify-start' : 'justify-end'} mb-6`}
      >
        <div className={`max-w-md ${isWitness ? 'order-2' : 'order-1'}`}>
          <div className={`flex items-center mb-1 ${isWitness ? 'justify-start' : 'justify-end'}`}>
            <p className={`font-semibold text-gray-900 text-sm ${isWitness ? 'text-left' : 'text-right'}`}>
              {message.speaker === 'detective' ? 'Detective' : 
               message.speaker === 'witness' ? 'Witness' : 'Detective AI'}
            </p>
            <span className="text-xs text-gray-500 ml-2">{message.timestamp}</span>
          </div>
          
          <div className={`p-4 rounded-xl text-sm ${
            isWitness 
              ? 'bg-gray-100 text-gray-800' 
              : isAI 
                ? 'bg-indigo-100/60 text-gray-800'
                : 'bg-indigo-600 text-white'
          }`}>
            <p>{message.content}</p>
            
            {message.images && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                {message.images.map((image, imgIndex) => (
                  <motion.div
                    key={imgIndex}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + imgIndex * 0.1 }}
                    className="relative rounded-lg overflow-hidden"
                  >
                    <img 
                      src={image} 
                      alt={`Evidence ${imgIndex + 1}`}
                      className="w-full h-20 object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 text-center">
                      {imgIndex === 0 ? 'Watch' : imgIndex === 1 ? 'Tattoo' : 'Suspect'}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {isWitness && (
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center mr-3 order-1 flex-shrink-0">
            <span className="material-symbols-outlined text-gray-600 text-sm">person</span>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/70 backdrop-blur-md border-b border-white/20 p-4"
      >
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300">
              <span className="material-symbols-outlined text-gray-700">arrow_back</span>
            </button>
            <div>
              <h1 className="text-xl font-medium text-gray-800">Case #008: The Silent Songbird</h1>
              <p className="text-sm text-gray-600">Transcription & Media</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300">
              <span className="material-symbols-outlined text-gray-700">ios_share</span>
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300"
              >
                <span className="material-symbols-outlined text-gray-700">more_vert</span>
              </button>
              
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10"
                >
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Export Transcript
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Save Images
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Print Report
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chat Messages */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <MessageBubble key={message.id} message={message} index={index} />
          ))}
        </div>
        
        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center space-x-4 mt-8"
        >
          <Button variant="secondary">
            Continue Interview
          </Button>
          <Button variant="primary">
            Generate Report
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
