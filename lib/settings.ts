import "server-only";
import { RESTAURANT_INFO } from "./constants";
import { db } from "./firebase";
import { settingsSchema, type SiteSettings } from "./validations";

const READ_TIMEOUT_MS = 5_000;

export const DEFAULT_SETTINGS: SiteSettings = {
  bookingsOpen: true,
  sendCustomerEmails: true,
  whatsappNumber: RESTAURANT_INFO.whatsappNumber,
  alertEmail: "",
};

/** The saved settings, with defaults for anything not saved yet. Throws when they cannot be read. */
export async function readSettings(): Promise<SiteSettings> {
  if (!db) return DEFAULT_SETTINGS;

  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Reading the settings timed out")), READ_TIMEOUT_MS);
  });
  try {
    const doc = await Promise.race([db.collection("settings").doc("site").get(), timeout]);
    return settingsSchema.parse({ ...DEFAULT_SETTINGS, ...doc.data() });
  } finally {
    clearTimeout(timer);
  }
}

/** Never throws: visitors get the defaults when the settings cannot be read. */
export async function getSettings(): Promise<SiteSettings> {
  try {
    return await readSettings();
  } catch (error) {
    console.error("Could not read the site settings; using the defaults:", error);
    return DEFAULT_SETTINGS;
  }
}
