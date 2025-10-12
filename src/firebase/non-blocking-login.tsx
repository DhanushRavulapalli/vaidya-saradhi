'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  return createUserWithEmailAndPassword(authInstance, email, password).then(() => {});
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** 
 * Initiates email/password sign-in. If the user does not exist, it automatically
 * creates a new user account with the same credentials.
 */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  return signInWithEmailAndPassword(authInstance, email, password)
    .then(() => {
      // Sign-in successful
    })
    .catch((error) => {
      // If sign-in fails, check if it's because the user doesn't exist.
      // Firebase can return 'auth/user-not-found' or 'auth/invalid-credential'. We'll catch both.
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        // User doesn't exist, so create a new account.
        return createUserWithEmailAndPassword(authInstance, email, password)
          .then(() => {
            // Sign-up and subsequent sign-in successful.
          })
          .catch((signUpError) => {
            // If sign-up also fails, re-throw the error to be handled by the caller.
            console.error("Sign-up failed after sign-in attempt:", signUpError);
            throw signUpError;
          });
      } else {
        // For other errors (e.g., wrong password), re-throw the original error.
        throw error;
      }
    }).then(() => {});
}
