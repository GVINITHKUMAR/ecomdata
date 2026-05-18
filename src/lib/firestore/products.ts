import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseSetupMessage } from "@/firebase/config";
import type { Product, ProductFormData } from "@/types";

const COLLECTION = "products";

function mapProductDoc(
  docSnap: import("firebase/firestore").QueryDocumentSnapshot
): Product {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    name: data.name ?? "",
    description: data.description ?? "",
    price: Number(data.price) || 0,
    category: data.category ?? "Uncategorized",
    stock: Number(data.stock) || 0,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : String(data.createdAt ?? ""),
  };
}

export async function addProduct(data: ProductFormData): Promise<string> {
  const docRef = await addDoc(collection(getDb(), COLLECTION), {
    ...data,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured()) {
    throw new Error(getFirebaseSetupMessage() ?? "Firebase is not configured.");
  }

  const database = getDb();

  try {
    // Prefer newest first when createdAt exists on documents
    const sortedQuery = query(
      collection(database, COLLECTION),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(sortedQuery);
    return snapshot.docs.map(mapProductDoc);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch products";

    // Fallback: fetch without orderBy (works on empty collections / missing index)
    if (
      message.includes("index") ||
      message.includes("failed-precondition") ||
      message.includes("createdAt")
    ) {
      const snapshot = await getDocs(collection(database, COLLECTION));
      return snapshot.docs.map(mapProductDoc);
    }

    if (message.includes("permission") || message.includes("PERMISSION_DENIED")) {
      throw new Error(
        "Firestore permission denied. In Firebase Console → Firestore → Rules, allow read/write for development, then publish."
      );
    }

    throw error instanceof Error ? error : new Error(message);
  }
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, id));
}
