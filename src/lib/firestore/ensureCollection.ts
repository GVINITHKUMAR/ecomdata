/**
 * Ensures the products collection exists and is writable in Firestore.
 * File: src/lib/firestore/ensureCollection.ts
 *
 * Note: Firestore creates collections automatically on first write.
 */

import {
  collection,
  addDoc,
  getDocs,
  limit,
  query,
  Timestamp,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseSetupMessage } from "@/firebase/config";

const COLLECTION = "products";

export type CollectionCheckResult = {
  success: boolean;
  message: string;
  productCount?: number;
  testDocId?: string;
};

/** Read products collection to verify it exists and is accessible */
export async function verifyProductsCollection(): Promise<CollectionCheckResult> {
  if (!isFirebaseConfigured()) {
    return {
      success: false,
      message: getFirebaseSetupMessage() ?? "Firebase not configured.",
    };
  }

  try {
    const snapshot = await getDocs(
      query(collection(getDb(), COLLECTION), limit(10))
    );
    return {
      success: true,
      message: `Products collection is ready (${snapshot.size} document(s) found).`,
      productCount: snapshot.size,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    if (msg.includes("permission") || msg.includes("PERMISSION_DENIED")) {
      return {
        success: false,
        message:
          "Permission denied. In Firebase Console → Firestore → Rules, allow read/write for development, then Publish.",
      };
    }
    return { success: false, message: msg };
  }
}

/** Writes a sample product to create the collection (only when empty or for testing) */
export async function createSampleProduct(): Promise<CollectionCheckResult> {
  const check = await verifyProductsCollection();
  if (!check.success) return check;

  try {
    const docRef = await addDoc(collection(getDb(), COLLECTION), {
      name: "Sample Product",
      description: "Auto-created to verify Firestore connection",
      price: 19.99,
      category: "Other",
      stock: 10,
      createdAt: Timestamp.now(),
    });

    return {
      success: true,
      message: "Sample product created! The products collection is working.",
      testDocId: docRef.id,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to create product";
    return { success: false, message: msg };
  }
}
