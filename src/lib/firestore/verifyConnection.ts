import { verifyProductsCollection } from "@/lib/firestore/ensureCollection";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseConfigStatus } from "@/firebase/config";

export type ConnectionTestResult = {
  success: boolean;
  message: string;
  projectId?: string;
  collectionsChecked?: string[];
  documentCount?: number;
};

export async function verifyFirestoreConnection(): Promise<ConnectionTestResult> {
  const status = getFirebaseConfigStatus();

  if (!isFirebaseConfigured()) {
    return {
      success: false,
      message:
        status.placeholderKeys.length > 0
          ? "Placeholder/demo values detected in .env.local. Run: npm run firebase:setup — or paste real keys from Firebase Console → Project settings → Your apps."
          : `Missing variables: ${status.missingKeys.join(", ")}`,
    };
  }

  const productsCheck = await verifyProductsCollection();

  return {
    success: productsCheck.success,
    message: productsCheck.message,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    collectionsChecked: ["products"],
    documentCount: productsCheck.productCount,
  };
}
