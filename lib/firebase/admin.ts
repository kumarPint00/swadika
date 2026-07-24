import "server-only";

import { App, cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { Auth, getAuth } from "firebase-admin/auth";
import { Firestore, getFirestore } from "firebase-admin/firestore";

let app: App | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

export function getFirebaseAdminApp(): App {
  if (app) return app;
  if (getApps().length) {
    app = getApp();
    return app;
  }
  if (!isFirebaseAdminConfigured()) {
    throw new Error("Firebase Admin credentials are missing.");
  }
  app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
  return app;
}

export function getAdminAuth(): Auth {
  if (!auth) auth = getAuth(getFirebaseAdminApp());
  return auth;
}

export function getAdminDb(): Firestore {
  if (!firestore) {
    firestore = getFirestore(getFirebaseAdminApp());
    firestore.settings({ ignoreUndefinedProperties: true });
  }
  return firestore;
}

