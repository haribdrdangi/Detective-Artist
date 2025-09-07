'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface CaseData {
  title: string;
  description: string;
  images: string[];
}

export default function CluesPage() {
  const [currentCaseIndex, setCurrentCaseIndex] = useState(1);
  
  const cases: CaseData[] = [
    {
      title: "Case #007: The Midnight Musician",
      description: "The suspect is male, mid-30s, with a distinctive scar above his left eyebrow. Witnesses report he was carrying a vintage guitar case and wearing a leather jacket with band patches. He was last seen near the old jazz club on Fifth Street, appearing nervous and checking his watch frequently.",
      images: [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuB6npPPN8n6LjZQRAl3o6ohUH6RyHJz4NJdUhmWolbOE8oE0T35VKNFffF0gEcIca2eWxi-do8ilMxI7fF7PpfxaG8GraMS3kKgRA-wzQgrWHjhJApjglSVMLn_mrWS8eeTf6XYslEO_0lee3mvBShP9ZfVDQVD77A8YhcwGa6a9F50O1Su02dd4swt44inqeAIE0YogJncpre9cX6syqduP6ZroBpKhqCuiQro9Yirlcq_xZE_CKm8vWTloHO8kEGoTI7IKlqeqNr2",
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j"
      ]
    },
    {
      title: "Case #008: The Silent Songbird",
      description: "The person of interest is female, early 20s. Witness reports mention a distinctive music note tattoo on her right wrist. She was wearing a vintage digital watch, possibly a Casio. She has a habit of humming a melody that no one recognizes. Last seen near an old record store, she appeared anxious, clutching a single, wilting white rose.",
      images: [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuB6npPPN8n6LjZQRAl3o6ohUH6RyHJz4NJdUhmWolbOE8oE0T35VKNFffF0gEcIca2eWxi-do8ilMxI7fF7PpfxaG8GraMS3kKgRA-wzQgrWHjhJApjglSVMLn_mrWS8eeTf6XYslEO_0lee3mvBShP9ZfVDQVD77A8YhcwGa6a9F50O1Su02dd4swt44inqeAIE0YogJncpre9cX6syqduP6ZroBpKhqCuiQro9Yirlcq_xZE_CKm8vWTloHO8kEGoTI7IKlqeqNr2",
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j"
      ]
    },
    {
      title: "Case #009: The Digital Ghost",
      description: "The suspect is described as androgynous, late 20s, with short platinum blonde hair and multiple facial piercings. They were seen wearing all black clothing and carrying a laptop bag with tech company stickers. Witnesses noted they seemed to be avoiding security cameras and kept their head down while walking.",
      images: [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDNh5ruggTwikuIZLqmVRtwvHQT-oHjIKrtLpUOwAiOvdgFOCXDKE9y9IZ8A9l3UL92szMklNtOjPNbJ9ek4xPZuYkAx4NGf3v6b6tO_J67M5Dh0LuOhvdrO6NwdiULp4QTDrTYUT3n_MknzwApbOj7sD9eQfgmhBauBxVLJ8tHRs57HeEBzbdhlavRKB3KCPiq-EZJiyBimdbVFgtpIlQCKG1itsmoZzjj68jpdMmkLaN1HY14Hg-GrC0iaJimci3jyYgiP99sFs5j"
      ]
    }
  ];

  const currentCase = cases[currentCaseIndex];

  const nextCase = () => {
    setCurrentCaseIndex((prev) => (prev + 1) % cases.length);
  };

  const prevCase = () => {
    setCurrentCaseIndex((prev) => (prev - 1 + cases.length) % cases.length);
  };

  const startInterview = () => {
    window.location.href = '/detective';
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
              <span className="material-symbols-outlined text-gray-700">arrow_back</span>
            </button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Evidence Collection</h1>
              <p className="text-gray-600">Review case details and evidence</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <span className="material-symbols-outlined mr-2">folder_open</span>
              Case Files
            </Button>
            <Button variant="primary" size="sm" onClick={startInterview}>
              <span className="material-symbols-outlined mr-2">mic</span>
              Start Interview
            </Button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Case Summary */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <Card variant="glass" className="p-8">
              <div className="flex items-center justify-between mb-6">
                <motion.h2 
                  key={currentCase.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl font-semibold text-gray-900"
                >
                  {currentCase.title}
                </motion.h2>
                
                <div className="flex space-x-2">
                  <button 
                    onClick={prevCase}
                    className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300"
                  >
                    <span className="material-symbols-outlined text-gray-700">chevron_left</span>
                  </button>
                  <button 
                    onClick={nextCase}
                    className="p-2 rounded-full hover:bg-white/30 transition-colors duration-300"
                  >
                    <span className="material-symbols-outlined text-gray-700">chevron_right</span>
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-2xl p-6">
                <motion.p 
                  key={currentCase.description}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-700 leading-relaxed text-base"
                >
                  {currentCase.description}
                </motion.p>
              </div>
              
              <div className="mt-6 flex space-x-4">
                <Button variant="secondary" className="flex-1">
                  <span className="material-symbols-outlined mr-2">edit</span>
                  Edit Details
                </Button>
                <Button variant="primary" className="flex-1" onClick={startInterview}>
                  <span className="material-symbols-outlined mr-2">psychology</span>
                  Begin Analysis
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Evidence Gallery */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card variant="elevated" className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Evidence Gallery</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                {currentCase.images.map((image, index) => (
                  <motion.div
                    key={`${currentCaseIndex}-${index}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="relative rounded-xl overflow-hidden group cursor-pointer"
                  >
                    <img 
                      src={image} 
                      alt={`Evidence ${index + 1}`}
                      className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <span className="material-symbols-outlined text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        zoom_in
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                      <p className="text-white text-xs font-medium">
                        Evidence {index + 1}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              <div className="space-y-3">
                <Button variant="ghost" className="w-full justify-start">
                  <span className="material-symbols-outlined mr-3">add_photo_alternate</span>
                  Add Evidence
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <span className="material-symbols-outlined mr-3">upload_file</span>
                  Import Files
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <span className="material-symbols-outlined mr-3">camera_alt</span>
                  Take Photo
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Case Navigation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 flex justify-center"
        >
          <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-md rounded-full px-4 py-2">
            {cases.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentCaseIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentCaseIndex 
                    ? 'bg-indigo-600 scale-125' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
