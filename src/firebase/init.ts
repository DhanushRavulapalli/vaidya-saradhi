
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, enableIndexedDbPersistence } from 'firebase/firestore';

// A type to hold all initialized Firebase services
export interface FirebaseServices {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

// IMPORTANT: This function should only be called on the client side.
export function initializeFirebase(): FirebaseServices {
  if (getApps().length > 0) {
    const app = getApp();
    return getSdks(app);
  }

  // Initialize the Firebase app.
  // We try to initialize without a config first, which is the pattern for Firebase App Hosting.
  let firebaseApp: FirebaseApp;
  try {
    firebaseApp = initializeApp();
  } catch (e) {
    // If that fails (common in local dev), we fall back to the provided config.
    if (process.env.NODE_ENV === "production") {
        console.warn('Automatic Firebase initialization failed. Falling back to firebaseConfig.', e);
    }
    firebaseApp = initializeApp(firebaseConfig);
  }

  // Attempt to enable offline persistence for Firestore.
  try {
    enableIndexedDbPersistence(getFirestore(firebaseApp));
  } catch (error: any) {
    if (error.code === 'failed-precondition') {
      console.warn('Firestore persistence could not be enabled. This is likely because multiple tabs are open.');
    } else if (error.code === 'unimplemented') {
      console.warn('The current browser does not support the features required to enable Firestore persistence.');
    }
  }

  return getSdks(firebaseApp);
}

// Helper function to get all the SDK instances from the app instance.
function getSdks(firebaseApp: FirebaseApp): FirebaseServices {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp)
  };
}
