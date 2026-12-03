import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

/**
 * Firebase Configuration for SKILORA
 *
 * To activate real Firebase Authentication, Firestore, and Storage:
 * 1. Create a Firebase project at https://console.firebase.google.com/
 * 2. Enable Email/Password Authentication, Cloud Firestore, and Firebase Storage.
 * 3. Add your web app config to environment variables (e.g., .env or your deployment secrets)
 *    with the VITE_FIREBASE_* keys listed in .env.example.
 *
 * When credentials are not provided, SKILORA automatically runs in
 * local mode using localStorage persistence.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_FIREBASE_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_MESSAGING_SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_FIREBASE_APP_ID',
};

export const isFirebaseConfigured: boolean = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  import.meta.env.VITE_FIREBASE_APP_ID &&
  !String(import.meta.env.VITE_FIREBASE_API_KEY).startsWith('YOUR_')
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  TRAINEES: 'trainees',
  TRAINERS: 'trainers',
  COURSES: 'courses',
  LESSONS: 'lessons',
  ENROLLMENTS: 'enrollments',
  MATERIALS: 'materials',
  SKILLS: 'skills',
  QUIZZES: 'quizzes',
  QUESTIONS: 'questions',
  RESULTS: 'results',
  CERTIFICATES: 'certificates',
  FEEDBACK: 'feedback',
  NOTIFICATIONS: 'notifications',
  ANNOUNCEMENTS: 'announcements',
} as const;
