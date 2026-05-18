/**
 * @deprecated Import from `@/firebase/config` instead.
 */
export {
  firebaseEnvKeys,
  firebaseConfig,
  getFirebaseConfigStatus,
  getFirebaseSetupMessage,
  type FirebaseConfigStatus,
  type FirebaseEnvKey,
} from "@/firebase/config";

import { getFirebaseSetupMessage } from "@/firebase/config";

export function getFirebaseConfigErrorMessage(): string | null {
  return getFirebaseSetupMessage();
}
