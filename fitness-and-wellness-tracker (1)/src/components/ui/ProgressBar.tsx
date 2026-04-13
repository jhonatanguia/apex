import React from 'react';
import { cn } from '../../utils/cn';

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  className?: string;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  label?: string;
}

const colors = {
  blue: 'bg-gradient-to-r from-[#007BFF] to-blue-400',
  green: 'bg-gradient-to-r from-green-500 to-emerald-400',
  orange: 'bg-gradient-to-r from-orange-500 to-amber-400',
  purple: 'bg-gradient-to-r from-purple-500 to-violet-400',
  red: 'bg-gradient-to-r from-red-500 to-rose-400',
};

const sizes = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export function ProgressBar({
  value,
  max = 100,
  className,
  color = 'blue',
  size = 'md',
  animated = true,
  label,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex justify-between mb-1 text-xs text-text-secondary">
          <span>{label}</span>
          <span>{Math.round(pct)}%</span>
        </div>
      )}
      <div className={cn('w-full bg-white/10 rounded-full overflow-hidden', sizes[size])}>
        <div
          className={cn(colors[color], sizes[size], 'rounded-full transition-all duration-700', animated && 'transition-all')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
