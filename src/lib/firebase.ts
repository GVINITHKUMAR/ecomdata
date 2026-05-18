/**
 * Firebase App + Firestore initialization
 * File: src/lib/firebase.ts
 *
 * Config:  src/firebase/config.ts
 * Env:     .env.local (project root)
 */

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import {
  firebaseConfig,
  getFirebaseConfigStatus,
  getFirebaseSetupMessage,
} from "@/firebase/config";

let firebaseApp: FirebaseApp | undefined;
let firestoreDb: Firestore | undefined;

function initFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;

  const setupMessage = getFirebaseSetupMessage();
  if (setupMessage && process.env.NODE_ENV === "development") {
    console.warn("[Firebase]", setupMessage);
    console.warn("[Firebase] Setup guide: http://localhost:3000/firebase-test");
    console.warn("[Firebase] Status:", getFirebaseConfigStatus());
  }

  firebaseApp =
    getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

  return firebaseApp;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfigStatus().configured;
}

export function getDb(): Firestore {
  const setupMessage = getFirebaseSetupMessage();
  if (setupMessage) {
    throw new Error(setupMessage);
  }

  if (!firestoreDb) {
    firestoreDb = getFirestore(initFirebaseApp());
  }
  return firestoreDb;
}

export { initFirebaseApp as getFirebaseApp };
