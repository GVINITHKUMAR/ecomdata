import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import type { Order, OrderFormData } from "@/types";

const COLLECTION = "orders";

export async function createOrder(data: OrderFormData): Promise<string> {
  const totalAmount = data.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const docRef = await addDoc(collection(getDb(), COLLECTION), {
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    items: data.items,
    totalAmount,
    status: data.status,
    createdAt: Timestamp.now(),
  });

  return docRef.id;
}

export async function getOrders(): Promise<Order[]> {
  const q = query(collection(getDb(), COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      customerName: data.customerName ?? "",
      customerEmail: data.customerEmail ?? "",
      items: data.items ?? [],
      totalAmount: Number(data.totalAmount) || 0,
      status: data.status ?? "pending",
      createdAt:
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : String(data.createdAt ?? ""),
    };
  });
}

export function calculateTotalRevenue(orders: Order[]): number {
  return orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.totalAmount, 0);
}
