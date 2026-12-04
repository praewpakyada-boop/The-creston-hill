import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_ADMIN_EMAIL = 'praewpakyada@gmail.com';

// Verbatim blueprint constraints synchronized with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idMaxLength: 128,
  itemIdMaxLength: 64,
  displayNameMinLength: 1,
  displayNameMaxLength: 120,
  emailMinLength: 3,
  emailMaxLength: 254,
  fullNameMinLength: 2,
  fullNameMaxLength: 160,
  phoneMaxLength: 40,
  preferredDateMaxLength: 10,
  preferredReferencesMaxCount: 5,
  messageMinLength: 1,
  messageMaxLength: 2000,
  advisoryNoteMaxLength: 1000,
  savedTitleMinLength: 1,
  savedTitleMaxLength: 120,
  savedNoteMaxLength: 500,
  referenceIdMinLength: 6,
  referenceIdMaxLength: 64,
} as const;

export const BLUEPRINT_PATTERNS = {
  id: /^[a-zA-Z0-9_-]+$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  referenceId: /^TCH-[0-9]{8}-[A-Z0-9]{6,16}$/,
  preferredDate: /^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$/,
} as const;

export function truncateBounded(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
