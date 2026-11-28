import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Mail,
  User,
  Phone,
  ArrowRight,
  Loader2,
  CheckCircle2,
  ShieldAlert,
  Send,
  HeartHandshake,
} from 'lucide-react';

import { FloatingInput } from './FloatingInput';
import { PasswordField } from './PasswordField';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { GoogleButton } from './GoogleButton';
import { DemoChips } from './DemoChips';
import { ForgotPasswordModal } from './ForgotPasswordModal';

import {
  loginWithGoogle,
  loginWithEmail,
  signUpWithEmail,
  resendVerificationEmail,
  loginWithDemo,
  getFirebaseFriendlyError,
} from '@/api/auth';
import { rolePortalPath, UserRole } from '@/types';

interface AuthFormProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
}

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Please enter your password'),
});

const signupSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    terms: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the terms and privacy policy',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type SignupFormValues = z.infer<typeof signupSchema>;

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onToggleMode }) => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [demoRoleLoading, setDemoRoleLoading] = useState<string | null>(null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  // Verification state for new signups
  const [verificationPendingEmail, setVerificationPendingEmail] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);

  // Login Form
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    watch: watchLogin,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  // Signup Form
  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    watch: watchSignup,
    formState: { errors: signupErrors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  const signupPassword = watchSignup('password');

  // Trigger celebratory confetti burst on successful auth before navigating
  const triggerSuccessBurst = () => {
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#00A896', '#002B4C', '#62D2C3', '#FFFFFF'],
      });
    } catch {}
  };

  // Google Sign-in Handler
  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle();
      triggerSuccessBurst();
      toast.success(`Welcome to CareSync, ${res.user.name}!`);
      setTimeout(() => {
        navigate(rolePortalPath(res.user.role));
      }, 500);
    } catch (err: any) {
      toast.error(getFirebaseFriendlyError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  // 1-Click Demo Login Handler
  const handleDemoLogin = async (role: UserRole, email: string) => {
    setDemoRoleLoading(role);
    try {
      const res = await loginWithDemo(role, email);
      triggerSuccessBurst();
      toast.success(`Signed in as ${res.user.name} (${res.user.role})`);
      setTimeout(() => {
        navigate(rolePortalPath(res.user.role));
      }, 400);
    } catch (err: any) {
      toast.error(getFirebaseFriendlyError(err));
    } finally {
      setDemoRoleLoading(null);
    }
  };

  // Login Submit Handler
  const onLogin = async (data: LoginFormValues) => {
    setSubmitting(true);
    try {
      const res = await loginWithEmail(data.email, data.password);
      triggerSuccessBurst();
      toast.success(`Welcome back, ${res.user.name}!`);
      setTimeout(() => {
        navigate(rolePortalPath(res.user.role));
      }, 500);
    } catch (err: any) {
      const msg = getFirebaseFriendlyError(err);
      if (msg.includes('verified') || err.message?.includes('verified')) {
        setVerificationPendingEmail(data.email);
      }
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Signup Submit Handler (Patients only)
  const onSignup = async (data: SignupFormValues) => {
    setSubmitting(true);
    try {
      const res = await signUpWithEmail(data.email, data.password, data.name, data.phone);
      setVerificationPendingEmail(data.email);
      toast.success('Account created! A verification link was sent to your email.');
    } catch (err: any) {
      toast.error(getFirebaseFriendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Resend verification email
  const handleResendVerification = async () => {
    setResendingEmail(true);
    try {
      await resendVerificationEmail();
      toast.success('Verification link resent! Please check your inbox and spam folder.');
    } catch (err: any) {
      toast.error(getFirebaseFriendlyError(err));
    } finally {
      setResendingEmail(false);
    }
  };

  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.05,
      },
    },
    exit: {
      opacity: 0,
      y: -8,
      transition: { duration: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <div className="w-full max-w-md mx-auto py-8 px-4 sm:px-0">
      <AnimatePresence mode="wait">
        {/* State A: Verification Notice */}
        {verificationPendingEmail ? (
          <motion.div
            key="verification-notice"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="p-8 rounded-3xl bg-white border border-teal-100 shadow-xl text-center space-y-5"
          >
            <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-200 text-[#00A896] flex items-center justify-center mx-auto shadow-sm">
              <Mail className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black font-heading text-[#1F2937]">
                Check Your Inbox
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                We've sent an activation link to <br />
                <strong className="text-[#1F2937] text-sm">{verificationPendingEmail}</strong>.
              </p>
              <p className="text-xs text-[#6B7280]">
                To protect patient privacy, please verify your email address before signing in.
              </p>
            </div>

            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendingEmail}
                className="w-full py-3 rounded-2xl bg-teal-50 text-[#00A896] font-bold text-xs hover:bg-teal-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {resendingEmail ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Resend Verification Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setVerificationPendingEmail(null);
                  if (mode === 'register') onToggleMode();
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#00A896] to-[#008C7D] text-white font-bold text-xs shadow-md hover:shadow-teal-500/25 active:scale-95 transition-all"
              >
                I've Verified My Email — Continue to Sign In
              </button>
            </div>
          </motion.div>
        ) : mode === 'login' ? (
          /* State B: Login Mode */
          <motion.div
            key="login-form-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6"
          >
            {/* Heading & Subtitle */}
            <motion.div variants={itemVariants} className="space-y-1.5">
              <h2 className="text-3xl font-extrabold font-heading text-[#002B4C] tracking-tight">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500">
                Sign in to manage appointments, track clinic queues, and consult doctors.
              </p>
            </motion.div>

            {/* Google One-Tap Sign In */}
            <motion.div variants={itemVariants}>
              <GoogleButton
                onClick={handleGoogleSignIn}
                loading={googleLoading}
                text="Continue with Google"
              />
            </motion.div>

            {/* Divider */}
            <motion.div variants={itemVariants} className="relative flex items-center justify-center">
              <div className="w-full border-t border-slate-200" />
              <span className="absolute px-3 bg-white text-xs font-semibold text-slate-400 uppercase tracking-widest">
                or sign in with email
              </span>
            </motion.div>

            {/* Email/Password Form */}
            <motion.form
              variants={itemVariants}
              onSubmit={handleLoginSubmit(onLogin)}
              className="space-y-4"
              noValidate
            >
              <FloatingInput
                label="Email address"
                type="email"
                icon={<Mail className="w-4 h-4" />}
                error={loginErrors.email?.message}
                {...registerLogin('email')}
              />

              <div className="space-y-1">
                <PasswordField
                  label="Password"
                  error={loginErrors.password?.message}
                  {...registerLogin('password')}
                />
                <div className="flex justify-end pr-1">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(true)}
                    className="text-xs font-bold text-[#00A896] hover:text-[#008C7D] hover:underline transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00A896] to-[#008C7D] hover:from-[#008C7D] hover:to-[#006E62] text-white font-bold text-sm shadow-[0_4px_16px_rgba(0,168,150,0.25)] hover:shadow-[0_8px_24px_rgba(0,168,150,0.35)] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>Sign in to CareSync</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.form>

            {/* Demo Accounts Quick Select */}
            <motion.div variants={itemVariants}>
              <DemoChips onSelect={handleDemoLogin} loadingRole={demoRoleLoading} />
            </motion.div>
          </motion.div>
        ) : (
          /* State C: Signup Mode (Patients only) */
          <motion.div
            key="signup-form-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6"
          >
            {/* Heading & Subtitle */}
            <motion.div variants={itemVariants} className="space-y-1.5">
              <h2 className="text-3xl font-extrabold font-heading text-[#002B4C] tracking-tight">
                Create Patient Account
              </h2>
              <p className="text-sm text-slate-500">
                Experience autonomous AI health booking with zero waiting room hassle.
              </p>
            </motion.div>

            {/* Role Notice */}
            <motion.div
              variants={itemVariants}
              className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/70 flex items-start gap-2.5 text-xs text-slate-700 leading-snug"
            >
              <HeartHandshake className="w-4 h-4 text-[#00A896] shrink-0 mt-0.5" />
              <span>
                <strong>Patient Registration:</strong> Doctors, clinic coordinators, and hospital staff are onboarded directly by their hospital administrator.
              </span>
            </motion.div>

            {/* Google One-Tap Sign In */}
            <motion.div variants={itemVariants}>
              <GoogleButton
                onClick={handleGoogleSignIn}
                loading={googleLoading}
                text="Sign up with Google"
              />
            </motion.div>

            {/* Divider */}
            <motion.div variants={itemVariants} className="relative flex items-center justify-center">
              <div className="w-full border-t border-slate-200" />
              <span className="absolute px-3 bg-white text-xs font-semibold text-slate-400 uppercase tracking-widest">
                or with email
              </span>
            </motion.div>

            {/* Signup Form */}
            <motion.form
              variants={itemVariants}
              onSubmit={handleSignupSubmit(onSignup)}
              className="space-y-3.5"
              noValidate
            >
              <FloatingInput
                label="Full name"
                icon={<User className="w-4 h-4" />}
                error={signupErrors.name?.message}
                {...registerSignup('name')}
              />

              <FloatingInput
                label="Email address"
                type="email"
                icon={<Mail className="w-4 h-4" />}
                error={signupErrors.email?.message}
                {...registerSignup('email')}
              />

              <FloatingInput
                label="Mobile phone number (optional)"
                type="tel"
                icon={<Phone className="w-4 h-4" />}
                error={signupErrors.phone?.message}
                {...registerSignup('phone')}
              />

              <div className="space-y-1">
                <PasswordField
                  label="Password"
                  error={signupErrors.password?.message}
                  {...registerSignup('password')}
                />
                <PasswordStrengthMeter password={signupPassword} />
              </div>

              <PasswordField
                label="Confirm password"
                error={signupErrors.confirmPassword?.message}
                {...registerSignup('confirmPassword')}
              />

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-500">
                  <input
                    type="checkbox"
                    className="mt-0.5 w-4 h-4 rounded text-[#00A896] focus:ring-[#00A896] border-slate-300"
                    {...registerSignup('terms')}
                  />
                  <span>
                    I accept the{' '}
                    <span className="text-[#00A896] font-semibold hover:underline">Terms of Service</span>{' '}
                    and acknowledge the{' '}
                    <span className="text-[#00A896] font-semibold hover:underline">Privacy Policy</span>.
                  </span>
                </label>
                {signupErrors.terms?.message && (
                  <p className="mt-1 text-xs text-red-600 font-semibold">
                    {signupErrors.terms.message}
                  </p>
                )}
              </div>

              {/* Create Account Button */}
              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00A896] to-[#008C7D] hover:from-[#008C7D] hover:to-[#006E62] text-white font-bold text-sm shadow-[0_4px_16px_rgba(0,168,150,0.25)] hover:shadow-[0_8px_24px_rgba(0,168,150,0.35)] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>Create CareSync Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        initialEmail={watchLogin('email')}
      />
    </div>
  );
};
