import React from 'react';
import { motion } from 'framer-motion';

interface PasswordStrengthMeterProps {
  password?: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password = '' }) => {
  if (!password) return null;

  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };

  const score = calculateStrength(password);

  const getLabel = () => {
    if (score <= 1) return { text: 'Weak', color: 'bg-red-500', textCol: 'text-red-600' };
    if (score <= 2) return { text: 'Fair', color: 'bg-amber-500', textCol: 'text-amber-600' };
    if (score <= 4) return { text: 'Good', color: 'bg-emerald-500', textCol: 'text-emerald-600' };
    return { text: 'Strong', color: 'bg-green-600', textCol: 'text-green-700' };
  };

  const { text, color, textCol } = getLabel();

  return (
    <div className="space-y-1.5 px-1 pt-1">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-[#6B7280]">Password Strength:</span>
        <span className={textCol}>{text}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 h-1.5">
        {[1, 2, 3, 4].map((step) => {
          const filled = (score >= 4 && step <= 4) || (score === 3 && step <= 3) || (score === 2 && step <= 2) || (score <= 1 && step === 1);
          return (
            <motion.div
              key={step}
              initial={false}
              animate={{
                opacity: filled ? 1 : 0.25,
              }}
              className={`h-full rounded-full transition-colors duration-300 ${
                filled ? color : 'bg-gray-200'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
