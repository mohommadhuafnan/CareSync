import React, { useState, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  isValid?: boolean;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, error, isValid, icon, rightElement, id, value, onChange, onFocus, onBlur, className = '', ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;

    const hasValue = value !== undefined && value !== null && value !== '';
    const isFloating = isFocused || hasValue;

    return (
      <div className="w-full space-y-1">
        <motion.div
          animate={error ? { x: [-3, 3, -3, 3, 0] } : {}}
          transition={{ duration: 0.3 }}
          className="relative w-full"
        >
          {/* Input Wrapper */}
          <div
            className={`relative flex items-center rounded-2xl transition-all duration-200 border ${
              error
                ? 'border-red-400 ring-4 ring-red-500/10 bg-red-50/20'
                : isFocused
                ? 'border-[#00A896] ring-4 ring-teal-500/10 bg-white shadow-xs'
                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            {/* Left Icon */}
            {icon && (
              <div
                className={`pl-4 shrink-0 transition-colors duration-200 ${
                  error ? 'text-red-500' : isFocused ? 'text-[#00A896]' : 'text-gray-400'
                }`}
              >
                {icon}
              </div>
            )}

            {/* Input Element */}
            <input
              ref={ref}
              id={inputId}
              value={value}
              onChange={onChange}
              onFocus={(e) => {
                setIsFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setIsFocused(false);
                onBlur?.(e);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? `${inputId}-error` : undefined}
              className={`w-full px-4 pt-5 pb-2 text-sm text-[#1F2937] placeholder-transparent bg-transparent outline-none rounded-2xl font-medium transition-all ${
                icon ? 'pl-2.5' : ''
              } ${rightElement || isValid ? 'pr-11' : ''} ${className}`}
              placeholder={label}
              {...props}
            />

            {/* Floating Label */}
            <label
              htmlFor={inputId}
              className={`absolute pointer-events-none transition-all duration-200 font-medium ${
                icon ? 'left-10' : 'left-4'
              } ${
                isFloating
                  ? 'top-1.5 text-[11px] font-bold ' +
                    (error ? 'text-red-600' : isFocused ? 'text-[#00A896]' : 'text-[#6B7280]')
                  : 'top-3.5 text-sm ' + (error ? 'text-red-500' : 'text-gray-400')
              }`}
            >
              {label}
            </label>

            {/* Right validation checkmark or custom element */}
            <div className="absolute right-3.5 flex items-center gap-1.5">
              {rightElement}
              <AnimatePresence>
                {isValid && !error && !rightElement && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="text-emerald-500 shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Focus Underline Sweep Effect */}
            <motion.div
              initial={false}
              animate={{
                scaleX: isFocused ? 1 : 0,
                opacity: isFocused ? 1 : 0,
              }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r from-transparent via-[#00A896] to-transparent rounded-full pointer-events-none"
            />
          </div>
        </motion.div>

        {/* Aria Live Error Notice */}
        <AnimatePresence>
          {error && (
            <motion.div
              id={`${inputId}-error`}
              role="alert"
              aria-live="polite"
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              className="flex items-center gap-1.5 px-2 text-xs font-semibold text-red-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

FloatingInput.displayName = 'FloatingInput';
