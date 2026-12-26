import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, initializeFirestore, type Firestore } from "firebase-admin/firestore";

// Server only. The service account bypasses the Firestore rules, so the rules can block
// everyone else. Never give these variables a NEXT_PUBLIC_ prefix.
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
// The key file writes line breaks as \n, and quotes may be copied along with the value.
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim()
  .replace(/^"|"$/g, "")
  .replace(/\\n/g, "\n");

function connect(): Firestore | null {
  if (!projectId || projectId.includes("placeholder") || !clientEmail || !privateKey) return null;

  try {
    const existing = getApps()[0];
    if (existing) return getFirestore(existing);

    const app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
    // REST starts faster than gRPC on serverless functions.
    return initializeFirestore(app, { preferRest: true });
  } catch (error) {
    console.error("Failed to initialize Firebase:", error);
    return null;
  }
}

/** Firestore with full access, or null when the service account is not configured. */
export const db = connect();
