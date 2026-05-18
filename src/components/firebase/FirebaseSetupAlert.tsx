"use client";

import Link from "next/link";
import {
  FIREBASE_ENV_FILE,
  getFirebaseConfigStatus,
  getFirebaseSetupMessage,
} from "@/firebase/config";

export function FirebaseSetupAlert() {
  const message = getFirebaseSetupMessage();
  if (!message) return null;

  const status = getFirebaseConfigStatus();

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
      <h3 className="font-semibold text-amber-900">Firebase not connected</h3>
      <p className="mt-2 text-sm text-amber-800">{message}</p>

      <div className="mt-4 rounded-lg bg-white/80 p-4 text-sm text-slate-700">
        <p className="font-medium text-slate-900">Fastest fix (Windows):</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            In terminal, run:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              npm run firebase:setup
            </code>
          </li>
          <li>Paste each value from Firebase Console when prompted</li>
          <li>
            Restart: <code className="rounded bg-slate-100 px-1">Ctrl+C</code>{" "}
            then{" "}
            <code className="rounded bg-slate-100 px-1">npm run dev</code>
          </li>
          <li>
            Open{" "}
            <Link href="/firebase-test" className="text-brand-600 underline">
              /firebase-test
            </Link>{" "}
            and click Test Connection
          </li>
        </ol>
        <p className="mt-3 text-xs text-slate-500">
          Config file: <code>Warehouse/{FIREBASE_ENV_FILE}</code>
          {status.placeholderKeys.length > 0 &&
            ` — ${status.placeholderKeys.length} key(s) still use placeholder text`}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/firebase-test"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
        >
          Open Setup & Test Page
        </Link>
        <a
          href="https://console.firebase.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100"
        >
          Firebase Console
        </a>
      </div>
    </div>
  );
}
