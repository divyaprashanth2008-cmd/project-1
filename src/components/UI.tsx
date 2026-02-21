import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const Card = ({ children, className, delay = 0 }: CardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.98 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true }}
    transition={{ 
      duration: 0.6, 
      delay, 
      ease: [0.21, 0.47, 0.32, 0.98] 
    }}
    whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
    className={cn("glass-card p-6", className)}
  >
    {children}
  </motion.div>
);

export const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'neon' | 'outline' }) => {
  const variants = {
    default: "bg-white/10 text-white/80",
    neon: "bg-neon-blue/20 text-neon-blue border border-neon-blue/30",
    outline: "border border-white/20 text-white/60"
  };
  
  return (
    <span className={cn("px-2 py-1 rounded-md text-xs font-medium", variants[variant])}>
      {children}
    </span>
  );
};
