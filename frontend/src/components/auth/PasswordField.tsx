import React, { useState, forwardRef } from 'react';
import { FloatingInput, FloatingInputProps } from './FloatingInput';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

export interface PasswordFieldProps extends Omit<FloatingInputProps, 'type' | 'icon' | 'rightElement'> {
  showStrength?: boolean;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ label = 'Password', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <FloatingInput
        ref={ref}
        label={label}
        type={showPassword ? 'text' : 'password'}
        icon={<Lock className="w-4 h-4" />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="p-1 rounded-lg text-gray-400 hover:text-[#00A896] hover:bg-teal-100/50 transition-colors"
          >
            <motion.div
              key={showPassword ? 'eye-off' : 'eye'}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </motion.div>
          </button>
        }
        {...props}
      />
    );
  }
);

PasswordField.displayName = 'PasswordField';
