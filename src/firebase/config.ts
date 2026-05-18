/**
 * Firebase configuration (single source of truth)
 * File: src/firebase/config.ts
 * Env file: Warehouse/.env.local (project root)
 */

export const FIREBASE_ENV_FILE = ".env.local";

export const firebaseEnvKeys = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
] as const;

export type FirebaseEnvKey = (typeof firebaseEnvKeys)[number];

/** Firebase Console field → .env.local variable */
export const firebaseFieldMapping = [
  { firebase: "apiKey", env: "NEXT_PUBLIC_FIREBASE_API_KEY" },
  { firebase: "authDomain", env: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN" },
  { firebase: "projectId", env: "NEXT_PUBLIC_FIREBASE_PROJECT_ID" },
  { firebase: "storageBucket", env: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET" },
  { firebase: "messagingSenderId", env: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID" },
  { firebase: "appId", env: "NEXT_PUBLIC_FIREBASE_APP_ID" },
] as const;

const PLACEHOLDER_MARKERS = [
  "your_api_key",
  "your-project-id",
  "your_project",
  "your_sender",
  "your_app_id",
  "your_",
  "replace_me",
  "paste_",
  "paste_your",
  "example",
  "demo",
];

function looksLikePlaceholder(value: string): boolean {
  const v = value.trim().toLowerCase();
  if (!v) return true;
  return PLACEHOLDER_MARKERS.some((marker) => v.includes(marker));
}

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
} as const;

export type FirebaseConfigStatus = {
  configured: boolean;
  missingKeys: FirebaseEnvKey[];
  placeholderKeys: FirebaseEnvKey[];
};

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const entries: [FirebaseEnvKey, string][] = [
    ["NEXT_PUBLIC_FIREBASE_API_KEY", firebaseConfig.apiKey],
    ["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
    ["NEXT_PUBLIC_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
    ["NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", firebaseConfig.storageBucket],
    [
      "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
      firebaseConfig.messagingSenderId,
    ],
    ["NEXT_PUBLIC_FIREBASE_APP_ID", firebaseConfig.appId],
  ];

  const missingKeys: FirebaseEnvKey[] = [];
  const placeholderKeys: FirebaseEnvKey[] = [];

  for (const [key, value] of entries) {
    if (!value.trim()) {
      missingKeys.push(key);
    } else if (looksLikePlaceholder(value)) {
      placeholderKeys.push(key);
    }
  }

  return {
    configured: missingKeys.length === 0 && placeholderKeys.length === 0,
    missingKeys,
    placeholderKeys,
  };
}

export function getFirebaseSetupMessage(): string | null {
  const status = getFirebaseConfigStatus();
  if (status.configured) return null;

  if (status.placeholderKeys.length > 0) {
    return `Firebase not connected: .env.local still has demo/placeholder text. Run "npm run firebase:setup" in the project folder, paste keys from Firebase Console, then restart with "npm run dev".`;
  }

  if (status.missingKeys.length > 0) {
    return `Firebase not connected: missing ${status.missingKeys.join(", ")} in .env.local. Run "npm run firebase:setup" to create the file.`;
  }

  return "Firebase not connected. Add keys to .env.local and restart: npm run dev";
}
