import React from 'react';
import { motion } from 'framer-motion';
import { GlassPanel } from './GlassPanel';
import { AuthForm } from './AuthForm';

interface AuthShellProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
}

export const AuthShell: React.FC<AuthShellProps> = ({ mode, onToggleMode }) => {
  const isLogin = mode === 'login';

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center p-0 lg:p-6 overflow-x-hidden">
      {/* Background Soft Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#00A896]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[450px] bg-[#62D2C3]/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container Card */}
      <div className="relative w-full max-w-6xl min-h-screen lg:min-h-[720px] lg:h-[760px] bg-white lg:rounded-[36px] shadow-[0_20px_60px_-15px_rgba(0,43,76,0.1)] border border-slate-200/80 overflow-hidden flex flex-col lg:flex-row">
        {/* Desktop Split Screen */}
        <div className="hidden lg:relative lg:flex w-full h-full">
          {/* Glass Panel Side */}
          <motion.div
            layout
            transition={{
              type: 'spring',
              stiffness: 120,
              damping: 18,
            }}
            className={`absolute top-0 bottom-0 w-1/2 z-20 overflow-hidden ${
              isLogin ? 'left-0 rounded-r-[32px]' : 'left-1/2 rounded-l-[32px]'
            }`}
          >
            <GlassPanel mode={mode} onToggleMode={onToggleMode} />
          </motion.div>

          {/* Form Side */}
          <motion.div
            layout
            transition={{
              type: 'spring',
              stiffness: 120,
              damping: 18,
            }}
            className={`absolute top-0 bottom-0 w-1/2 z-10 flex flex-col justify-center px-10 xl:px-14 py-8 overflow-y-auto ${
              isLogin ? 'left-1/2' : 'left-0'
            }`}
          >
            <AuthForm mode={mode} onToggleMode={onToggleMode} />
          </motion.div>
        </div>

        {/* Mobile View: Compact Header + Full Form */}
        <div className="flex flex-col lg:hidden w-full min-h-screen">
          <GlassPanel mode={mode} onToggleMode={onToggleMode} isCompactMobile />
          <div className="w-full flex-1 px-5 py-8 bg-white flex flex-col justify-center">
            <AuthForm mode={mode} onToggleMode={onToggleMode} />
          </div>
        </div>
      </div>
    </div>
  );
};
