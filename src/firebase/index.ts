
'use client';

// This is the primary "barrel" file for all Firebase-related functionality.
// It re-exports everything from the other modules, providing a single entry point for the rest of the app.

// Core provider and hooks
export {
  FirebaseClientProvider,
  useFirebase,
  useAuth,
  useFirestore,
  useFirebaseApp,
} from './client-provider';

// Initialization logic (primarily for the provider, but can be used elsewhere if needed)
export { initializeFirebase, type FirebaseServices } from './init';

// Authentication-specific hooks
export { useUser } from './auth/use-user';

// Firestore-specific hooks
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';

// Non-blocking (optimistic) update functions
export * from './non-blocking-updates';
export * from './non-blocking-login';

// Custom error handling infrastructure
export * from './errors';
export * from './error-emitter';
