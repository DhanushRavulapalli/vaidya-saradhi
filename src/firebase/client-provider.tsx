
'use client';

import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { initializeFirebase, type FirebaseServices } from '@/firebase/init';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean;
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// The actual React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * Provides the core Firebase services (App, Auth, Firestore) and user authentication state
 * to the component tree. This component handles the initialization of Firebase on the client side.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  // useMemo ensures that Firebase is initialized only once per component lifecycle.
  const services = useMemo<FirebaseServices | null>(() => {
    // Firebase should only be initialized on the client.
    if (typeof window !== 'undefined') {
      return initializeFirebase();
    }
    return null;
  }, []);

  const [user, setUser] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userError, setUserError] = useState<Error | null>(null);

  useEffect(() => {
    if (!services?.auth) {
      setIsUserLoading(false);
      return;
    }
    
    // Subscribe to Firebase auth state changes.
    const unsubscribe = onAuthStateChanged(
      services.auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setIsUserLoading(false);
      },
      (error) => {
        console.error("Firebase Auth state error:", error);
        setUserError(error);
        setIsUserLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [services?.auth]);
  
  // Memoize the full context value to prevent unnecessary re-renders.
  const contextValue = useMemo((): FirebaseContextState => ({
    areServicesAvailable: !!services,
    firebaseApp: services?.firebaseApp ?? null,
    firestore: services?.firestore ?? null,
    auth: services?.auth ?? null,
    user,
    isUserLoading,
    userError,
  }), [services, user, isUserLoading, userError]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
}


// --- HOOKS ---

/**
 * Hook to access all core Firebase services and user state.
 * Throws an error if used outside of a FirebaseClientProvider.
 */
export const useFirebase = (): FirebaseContextState => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseClientProvider.');
  }
  return context;
};

/** Hook to safely access the Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  if (!auth) {
    throw new Error('Firebase Auth service is not available. Check FirebaseClientProvider setup.');
  }
  return auth;
};

/** Hook to safely access the Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  if (!firestore) {
    throw new Error('Firebase Firestore service is not available. Check FirebaseClientProvider setup.');
  }
  return firestore;
};

/** Hook to safely access the Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  if (!firebaseApp) {
    throw new Error('Firebase App instance is not available. Check FirebaseClientProvider setup.');
  }
  return firebaseApp;
};
