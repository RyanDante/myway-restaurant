import fs from "fs";
import path from "path";
import { FALLBACK_MENU } from "../lib/constants";

// Inline .env.local loader to supply configuration outside Next.js runtime
try {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envFile = fs.readFileSync(envPath, "utf8");
    envFile.split("\n").forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || "";
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
        process.env[key] = value.trim();
      }
    });
    console.log("Loaded configurations from .env.local");
  }
} catch (err) {
  console.warn("Unable to load environment variables from .env.local", err);
}

// Helper function to force operations to timeout if Firestore connection hangs
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms. Check your network and Firebase settings.`));
    }, ms);
    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function seed() {
  // Imported here because it reads the variables loaded above
  const { db } = await import("../lib/firebase");
  if (!db) {
    console.error("Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env.local.");
    process.exit(1);
  }

  console.log(`Initializing upload of ${FALLBACK_MENU.length} menu items...`);
  
  for (const item of FALLBACK_MENU) {
    try {
      // Set document with ID matching menu item code ID, wrapped in a 6-second timeout
      await withTimeout(db.collection("menu").doc(item.id).set(item), 6000);
      console.log(`[SEED] Success: ${item.nameEn} (${item.category})`);
    } catch (err: any) {
      console.error(`[SEED] Error seeding ${item.nameEn}:`, err.message || err);
      console.error("Check that the service account in .env.local belongs to this Firebase project.");
      process.exit(1);
    }
  }
  
  console.log("Seeding catalog finished successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Fatal Seeding Process Failure:", err);
  process.exit(1);
});
