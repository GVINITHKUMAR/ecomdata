"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { verifyFirestoreConnection } from "@/lib/firestore/verifyConnection";
import { createSampleProduct } from "@/lib/firestore/ensureCollection";
import {
  firebaseEnvKeys,
  firebaseFieldMapping,
  getFirebaseConfigStatus,
} from "@/firebase/config";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { ConnectionTestResult } from "@/lib/firestore/verifyConnection";
import type { CollectionCheckResult } from "@/lib/firestore/ensureCollection";

export default function FirebaseTestPage() {
  const [testing, setTesting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [result, setResult] = useState<ConnectionTestResult | null>(null);
  const [seedResult, setSeedResult] = useState<CollectionCheckResult | null>(
    null
  );
  const status = getFirebaseConfigStatus();
  const connected = isFirebaseConfigured();

  const handleTest = async () => {
    setTesting(true);
    setResult(null);
    setResult(await verifyFirestoreConnection());
    setTesting(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    setSeedResult(await createSampleProduct());
    setSeeding(false);
  };

  return (
    <div>
      <PageHeader
        title="Firebase Setup & Test"
        description="Connect Firestore and verify the products collection"
      />

      {!connected && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-900">
            Action required: paste your Firebase keys
          </p>
          <p className="mt-2 text-sm text-amber-800">
            Run in terminal:{" "}
            <code className="rounded bg-amber-100 px-1.5">npm run firebase:setup</code>
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Step 1: Check .env.local">
          <p className="mb-3 text-sm text-slate-600">
            File: <code className="rounded bg-slate-100 px-1">Warehouse/.env.local</code>
          </p>
          <ul className="space-y-2 text-sm">
            {firebaseEnvKeys.map((key) => {
              const isMissing = status.missingKeys.includes(key);
              const isPlaceholder = status.placeholderKeys.includes(key);
              const isOk = !isMissing && !isPlaceholder;
              return (
                <li
                  key={key}
                  className="flex justify-between rounded-lg border border-slate-100 px-3 py-2"
                >
                  <span className="font-mono text-xs">{key}</span>
                  <span
                    className={`text-xs font-medium ${
                      isOk ? "text-green-600" : isPlaceholder ? "text-amber-600" : "text-red-600"
                    }`}
                  >
                    {isOk ? "✓ OK" : isPlaceholder ? "⚠ Placeholder" : "✗ Empty"}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Step 2: Where to paste values">
          <p className="mb-3 text-sm text-slate-600">
            Firebase Console → ⚙️ Project settings → Your apps → Web app
          </p>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Firebase field</th>
                <th className="pb-2">.env.local variable</th>
              </tr>
            </thead>
            <tbody>
              {firebaseFieldMapping.map((row) => (
                <tr key={row.env} className="border-b border-slate-50">
                  <td className="py-2 font-mono text-slate-700">{row.firebase}</td>
                  <td className="py-2 font-mono text-brand-600">{row.env}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Step 3: Test Firestore">
          <Button onClick={handleTest} isLoading={testing} disabled={!connected}>
            Test Connection
          </Button>
          {result && (
            <div
              className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                result.success
                  ? "bg-green-50 text-green-800 border border-green-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              <p className="font-medium">{result.success ? "Connected ✓" : "Failed ✗"}</p>
              <p className="mt-1">{result.message}</p>
            </div>
          )}
        </Card>

        <Card title="Step 4: Create products collection">
          <p className="mb-3 text-sm text-slate-600">
            Firestore creates the <code>products</code> collection on first write.
            Click below to add a sample product.
          </p>
          <Button
            variant="secondary"
            onClick={handleSeed}
            isLoading={seeding}
            disabled={!connected}
          >
            Create Sample Product
          </Button>
          {seedResult && (
            <p
              className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                seedResult.success
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {seedResult.message}
            </p>
          )}
        </Card>
      </div>

      <Card className="mt-6" title="Restart after changing .env.local">
        <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
{`# 1. Stop server
Ctrl + C

# 2. (Optional) verify env file
npm run firebase:check

# 3. Start server
npm run dev

# 4. Open test page
http://localhost:3000/firebase-test`}
        </pre>
      </Card>

      <p className="mt-6 text-center">
        <Link href="/products" className="text-sm text-brand-600 hover:underline">
          Go to Products →
        </Link>
      </p>
    </div>
  );
}
