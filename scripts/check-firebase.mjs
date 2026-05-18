/**
 * Validates .env.local Firebase variables (run: npm run firebase:check)
 */
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, ".env.local");

const PLACEHOLDERS = [
  "your_api_key",
  "your-project-id",
  "your_project",
  "your_sender",
  "your_app_id",
  "paste_",
  "replace_me",
];

const KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

if (!existsSync(envPath)) {
  console.error("\n❌ Missing .env.local");
  console.error("   Run: npm run firebase:setup");
  console.error("   Or:  Copy-Item .env.local.example .env.local\n");
  process.exit(1);
}

const content = readFileSync(envPath, "utf8");
const values = {};

for (const line of content.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  const val = trimmed.slice(eq + 1).trim();
  values[key] = val;
}

let ok = true;

console.log("\nFirebase .env.local check\n");

for (const key of KEYS) {
  const val = values[key] ?? "";
  const lower = val.toLowerCase();
  const isEmpty = !val;
  const isPlaceholder = PLACEHOLDERS.some((p) => lower.includes(p));

  if (isEmpty) {
    console.log(`  ✗ ${key} — empty`);
    ok = false;
  } else if (isPlaceholder) {
    console.log(`  ⚠ ${key} — still a placeholder/demo value`);
    ok = false;
  } else {
    console.log(`  ✓ ${key}`);
  }
}

console.log("");

if (ok) {
  console.log("✅ All Firebase env vars look valid.");
  console.log("   Restart dev server if you just changed .env.local: npm run dev");
  console.log("   Then open: http://localhost:3000/firebase-test\n");
} else {
  console.log("❌ Fix .env.local then restart: npm run dev");
  console.log("   Quick setup: npm run firebase:setup\n");
  process.exit(1);
}
