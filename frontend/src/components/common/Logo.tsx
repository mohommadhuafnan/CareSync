import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  white?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showTagline = false,
  white = false,
}) => {
  const iconSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-13 h-13 rounded-2xl',
  };

  const svgSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 group ${className}`}>
      {/* Asiri Green/Teal rounded square with HeartPulse icon */}
      <div
        className={`${iconSizes[size]} flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105 ${
          white
            ? 'bg-white/20 backdrop-blur-md border border-white/30 text-white'
            : 'bg-gradient-to-br from-[#00A896] to-[#00897B] text-white shadow-teal-500/20'
        }`}
      >
        <HeartPulse className={`${svgSizes[size]} animate-pulse`} />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1 leading-none">
          <span
            className={`${textSizes[size]} font-heading font-black tracking-tight ${
              white ? 'text-white' : 'text-[#002B4C]'
            }`}
          >
            CareSync
          </span>
          <span className={`${textSizes[size]} font-heading font-black tracking-tight ${white ? 'text-teal-200' : 'text-[#00A896]'}`}>
            AI
          </span>
        </div>
        {showTagline && (
          <span className={`text-[9px] font-bold tracking-[0.18em] uppercase mt-0.5 ${white ? 'text-teal-100' : 'text-[#6B7280]'}`}>
            Healthcare Orchestration
          </span>
        )}
      </div>
    </Link>
  );
};
