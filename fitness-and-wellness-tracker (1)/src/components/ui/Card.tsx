import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  gradient?: boolean;
}

export function Card({ children, className, onClick, gradient }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-2xl p-4 transition-all duration-200',
        gradient
          ? 'bg-gradient-to-br from-[#007BFF]/20 to-[#2C3E50]/40 border border-[#007BFF]/30'
          : 'bg-surface border border-white/5',
        onClick && 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function GlassCard({ children, className, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-2xl p-4 backdrop-blur-sm border transition-all duration-200',
        'bg-white/5 border-white/10',
        onClick && 'cursor-pointer hover:bg-white/10',
        className
      )}
    >
      {children}
    </div>
  );
}
