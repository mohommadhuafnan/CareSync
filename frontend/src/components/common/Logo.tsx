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
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  const symbolSizes = {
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
      {/* Orange rounded square with HeartPulse */}
      <div
        className={`${iconSizes[size]} bg-gradient-to-tr from-primary to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform duration-200`}
      >
        <HeartPulse className={`${symbolSizes[size]} text-white`} strokeWidth={2.5} />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className={`${textSizes[size]} font-heading font-extrabold tracking-tight ${
              white ? 'text-white' : 'text-ink'
            }`}
          >
            CareSync
          </span>
          <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-primary text-white uppercase tracking-wider">
            AI
          </span>
        </div>
        {showTagline && (
          <span className={`text-[10px] tracking-wide ${white ? 'text-orange-100' : 'text-muted'}`}>
            One Conversation. Complete Healthcare.
          </span>
        )}
      </div>
    </Link>
  );
};
