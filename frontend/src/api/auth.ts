import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { apiClient } from './client';
import { useAuthStore } from '@/store/authStore';
import { User, UserRole } from '@/types';

export interface AuthSuccessResult {
  token: string;
  user: User;
  is_new_user?: boolean;
}

export function getFirebaseFriendlyError(error: any): string {
  if (!error) return 'An unexpected authentication error occurred.';
  const code = error.code || '';
  const message = error.message || '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please double check and try again.';
    case 'auth/user-not-found':
      return 'No CareSync account found with this email address.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email address. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters with mixed letters and numbers.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before completion. Please try again.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for CareSync AI.';
    case 'auth/network-request-failed':
      return 'Network connection issue. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many consecutive failed attempts. Please wait a few moments before trying again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is currently disabled in your Firebase console.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    default:
      if (error.response?.data?.detail) {
        return error.response.data.detail;
      }
      return message.replace('Firebase: ', '').replace(/\(auth\/.*\)\.?/, '').trim() || 'Authentication failed.';
  }
}

/**
 * Sign in with Google Popup via Firebase, then exchange Firebase ID token
 * for our CareSync JWT and user session.
 */
export async function loginWithGoogle(): Promise<AuthSuccessResult> {
  const userCred = await signInWithPopup(auth, googleProvider);
  const idToken = await userCred.user.getIdToken();

  const res = await apiClient.post('/auth/firebase', {
    id_token: idToken,
    name: userCred.user.displayName || undefined,
    phone: userCred.user.phoneNumber || undefined,
  });

  const { token, user, is_new_user } = res.data;
  useAuthStore.getState().login(token, user);
  return { token, user, is_new_user };
}

/**
 * Register a new patient account with Email & Password in Firebase,
 * set displayName, and trigger verification email.
 */
export async function signUpWithEmail(
  email: string,
  pass: string,
  name: string,
  phone?: string
): Promise<{ firebaseUser: FirebaseUser; emailSent: boolean }> {
  const userCred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
  
  if (name.trim()) {
    await updateProfile(userCred.user, {
      displayName: name.trim(),
    });
  }

  let emailSent = false;
  try {
    await sendEmailVerification(userCred.user);
    emailSent = true;
  } catch (err) {
    console.warn('Could not send Firebase email verification automatically:', err);
  }

  return { firebaseUser: userCred.user, emailSent };
}

/**
 * Sign in with Email & Password. Ensures email is verified for patient security,
 * then exchanges Firebase ID token for CareSync session.
 */
export async function loginWithEmail(email: string, pass: string): Promise<AuthSuccessResult> {
  const userCred = await signInWithEmailAndPassword(auth, email.trim(), pass);

  // Check email verification status
  if (!userCred.user.emailVerified) {
    // Optionally trigger a fresh verification link
    try {
      await sendEmailVerification(userCred.user);
    } catch {}
    throw new Error(
      'Your email address is not verified yet. We have resent a verification link to your inbox. Please verify and try again.'
    );
  }

  const idToken = await userCred.user.getIdToken();
  const res = await apiClient.post('/auth/firebase', {
    id_token: idToken,
  });

  const { token, user, is_new_user } = res.data;
  useAuthStore.getState().login(token, user);
  return { token, user, is_new_user };
}

/**
 * Resend email verification to current user or given email
 */
export async function resendVerificationEmail(): Promise<boolean> {
  if (auth.currentUser) {
    await sendEmailVerification(auth.currentUser);
    return true;
  }
  return false;
}

/**
 * Trigger Firebase Password Reset Email
 */
export async function sendPasswordReset(email: string): Promise<boolean> {
  await sendPasswordResetEmail(auth, email.trim());
  return true;
}

/**
 * Sign out of Firebase and clear CareSync JWT store
 */
export async function logout(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('Firebase signOut error:', err);
  }
  useAuthStore.getState().logout();
}

/**
 * Demo accounts direct login against /auth/login (preserves mock & demo flow)
 */
export async function loginWithDemo(role: UserRole, email: string): Promise<AuthSuccessResult> {
  try {
    const res = await apiClient.post('/auth/login', {
      email: email.trim(),
      password: 'Demo@1234',
    });
    const { token, user } = res.data;
    useAuthStore.getState().login(token, user);
    return { token, user };
  } catch (err) {
    // Fallback to local demo store if offline/disconnected
    useAuthStore.getState().loginAsDemo(role);
    const store = useAuthStore.getState();
    return { token: store.token!, user: store.user! };
  }
}
