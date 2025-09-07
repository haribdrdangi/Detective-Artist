'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

interface ActiveCase {
  id: string;
  title: string;
  status: 'active' | 'pending' | 'completed';
  lastActivity: string;
  progress: number;
  priority: 'high' | 'medium' | 'low';
}

export default function HomePage() {
  const [activeCases] = useState<ActiveCase[]>([
    {
      id: '008',
      title: 'The Silent Songbird',
      status: 'active',
      lastActivity: '2 hours ago',
      progress: 75,
      priority: 'high'
    },
    {
      id: '007',
      title: 'The Midnight Musician',
      status: 'pending',
      lastActivity: '1 day ago',
      progress: 45,
      priority: 'medium'
    },
    {
      id: '009',
      title: 'The Digital Ghost',
      status: 'active',
      lastActivity: '30 minutes ago',
      progress: 20,
      priority: 'high'
    }
  ]);

  const quickActions = [
    {
      title: 'New Investigation',
      description: 'Start a new criminal identification case',
      icon: 'add_circle',
      action: () => window.location.href = '/clues',
      color: 'bg-indigo-600'
    },
    {
      title: 'Voice Interview',
      description: 'Begin AI-powered witness interrogation',
      icon: 'mic',
      action: () => window.location.href = '/detective',
      color: 'bg-green-600'
    },
    {
      title: 'Review Evidence',
      description: 'Analyze collected evidence and clues',
      icon: 'folder_open',
      action: () => window.location.href = '/clues',
      color: 'bg-orange-600'
    },
    {
      title: 'View Transcripts',
      description: 'Access conversation transcripts and media',
      icon: 'transcription',
      action: () => window.location.href = '/transcription',
      color: 'bg-purple-600'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500';
      case 'medium': return 'border-yellow-500';
      case 'low': return 'border-green-500';
      default: return 'border-gray-300';
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Investigation Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your criminal identification cases</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>System Online</span>
            </div>
            <Button variant="primary">
              <span className="material-symbols-outlined mr-2">add</span>
              New Case
            </Button>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <Card 
                  variant="glass" 
                  className="p-4 cursor-pointer hover:shadow-lg transition-all duration-300"
                  onClick={action.action}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center`}>
                      <span className="material-symbols-outlined text-white">
                        {action.icon}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{action.title}</h3>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Active Cases */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Active Cases</h2>
            <Button variant="ghost" size="sm">
              <span className="material-symbols-outlined mr-2">filter_list</span>
              Filter
            </Button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {activeCases.map((case_, index) => (
              <motion.div
                key={case_.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <Card 
                  variant="elevated" 
                  className={`p-6 border-l-4 ${getPriorityColor(case_.priority)} cursor-pointer hover:shadow-xl transition-all duration-300`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        Case #{case_.id}
                      </h3>
                      <p className="text-gray-600">{case_.title}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(case_.status)}`}>
                      {case_.status}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>{case_.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${case_.progress}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                        className="bg-indigo-600 h-2 rounded-full"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Last activity: {case_.lastActivity}
                    </span>
                    <div className="flex space-x-2">
                      <button className="p-1 rounded hover:bg-gray-100">
                        <span className="material-symbols-outlined text-gray-400 text-sm">
                          visibility
                        </span>
                      </button>
                      <button className="p-1 rounded hover:bg-gray-100">
                        <span className="material-symbols-outlined text-gray-400 text-sm">
                          edit
                        </span>
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* System Status */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card variant="glass" className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-600">check_circle</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">AI Models</p>
                  <p className="text-sm text-gray-600">Online & Ready</p>
                </div>
              </div>
            </Card>
            
            <Card variant="glass" className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-600">cloud_done</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">API Status</p>
                  <p className="text-sm text-gray-600">Connected</p>
                </div>
              </div>
            </Card>
            
            <Card variant="glass" className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-purple-600">storage</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Database</p>
                  <p className="text-sm text-gray-600">Synchronized</p>
                </div>
              </div>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
