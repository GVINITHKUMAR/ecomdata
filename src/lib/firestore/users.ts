import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { getDb } from "@/lib/firebase";
import type { UserProfile } from "@/types/auth";

function toIsoString(value: Timestamp | string | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  return value.toDate().toISOString();
}

export async function createUserProfile(
  user: User,
  name: string
): Promise<UserProfile> {
  const db = getDb();
  const ref = doc(db, "users", user.uid);
  const profile: UserProfile = {
    uid: user.uid,
    name: name.trim(),
    email: user.email ?? "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await setDoc(ref, {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getDb();
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    uid,
    name: (data.name as string) ?? "",
    email: (data.email as string) ?? "",
    createdAt: toIsoString(data.createdAt as Timestamp | string),
    updatedAt: toIsoString(data.updatedAt as Timestamp | string),
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const existing = await getUserProfile(user.uid);
  if (existing) return existing;

  return createUserProfile(user, user.displayName ?? "User");
}
