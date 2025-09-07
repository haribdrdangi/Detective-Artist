'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CardProps } from '@/types';

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'default',
}) => {
  const baseClasses = 'rounded-2xl transition-all duration-300';
  
  const variantClasses = {
    default: 'bg-white shadow-lg border border-gray-200',
    glass: 'bg-white/70 backdrop-blur-md shadow-xl border border-white/20',
    elevated: 'bg-white shadow-2xl border border-gray-100',
  };
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2, shadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
      className={classes}
    >
      {children}
    </motion.div>
  );
};

export default Card;
