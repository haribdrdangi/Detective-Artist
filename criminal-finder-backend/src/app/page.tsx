'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function LandingPage() {
  const features = [
    {
      icon: 'psychology',
      title: 'AI Detective',
      description: 'Advanced AI-powered interrogation system that conducts professional witness interviews'
    },
    {
      icon: 'face',
      title: 'Face Generation',
      description: 'Generate photorealistic suspect images from voice descriptions using Gemini Flash'
    },
    {
      icon: 'mic',
      title: 'Voice Interface',
      description: 'Real-time voice recognition with dynamic audio visualization and processing'
    },
    {
      icon: 'security',
      title: 'Law Enforcement',
      description: 'Professional-grade tools designed specifically for police and security agencies'
    }
  ];

  const navigateToHome = () => {
    window.location.href = '/home';
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-6xl font-bold text-gray-900 mb-6">
              Detective Artist
              <span className="text-indigo-600"> AI</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Professional-grade criminal identification system powered by AI.
              Generate photorealistic suspect sketches through intelligent voice interrogation
              and real-time image generation.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex justify-center space-x-4"
            >
              <Button size="lg" onClick={navigateToHome}>
                <span className="material-symbols-outlined mr-2">play_arrow</span>
                Start Investigation
              </Button>
              <Button variant="secondary" size="lg">
                <span className="material-symbols-outlined mr-2">info</span>
                Learn More
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Advanced AI Investigation Tools
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Cutting-edge technology designed for law enforcement professionals
              to accelerate criminal identification and case resolution.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
              >
                <Card variant="glass" className="p-6 text-center h-full">
                  <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-indigo-600 text-2xl">
                      {feature.icon}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Ready to Revolutionize Criminal Investigation?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join law enforcement agencies worldwide using AI-powered tools
              to solve cases faster and more accurately than ever before.
            </p>
            <Button size="lg" onClick={navigateToHome}>
              <span className="material-symbols-outlined mr-2">rocket_launch</span>
              Begin Your First Case
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Detective Artist AI</h3>
              <p className="text-gray-400">
                Professional criminal identification system powered by advanced AI technology.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Voice-Powered Interrogation</li>
                <li>AI Image Generation</li>
                <li>Real-time Processing</li>
                <li>Professional Reports</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Technology</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Gemini 2.5 Live API</li>
                <li>Gemini Flash Image</li>
                <li>WebSocket Real-time</li>
                <li>Next.js 15 Framework</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Detective Artist AI. Built for the Nano Banana Hackathon.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
