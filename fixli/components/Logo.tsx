
import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', theme = 'dark' }) => {
  const sizes = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-14'
  };

  const textColor = theme === 'dark' ? 'text-fixli-navy' : 'text-white';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`relative ${sizes[size]} aspect-square bg-fixli-orange rounded-xl flex items-center justify-center shadow-lg shadow-fixli-orange/20`}>
        <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 fill-white">
          <path d="M25 20 H75 V35 H40 V50 H65 V65 H40 V90 H25 Z" />
          <circle cx="75" cy="20" r="6" className="fill-orange-200/50" />
        </svg>
      </div>
      <span className={`font-outfit font-bold tracking-tight text-xl md:text-2xl ${textColor}`}>
        Fixli<span className="text-fixli-orange">.</span>
      </span>
    </div>
  );
};
