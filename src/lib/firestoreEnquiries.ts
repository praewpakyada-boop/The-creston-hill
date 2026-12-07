import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BLUEPRINT_LIMITS,
  BLUEPRINT_PATTERNS,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  truncateBounded,
} from './firebase';

export type EnquiryInterest = 'land' | 'viewing' | 'both';
export type EnquiryStatus = 'submitted' | 'scheduled' | 'completed' | 'archived';
export type PreferredLang = 'en' | 'th';

export interface SavedCollectionRecord {
  itemId: string;
  ownerId: string;
  title: string;
  category: 'residence' | 'land';
  note: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PrivateEnquiryRecord {
  referenceId: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  interest: EnquiryInterest;
  preferredDate: string;
  preferredReferences: string[];
  message: string;
  privacyAccepted: true;
  marketingConsent: boolean;
  lang: PreferredLang;
  status: EnquiryStatus;
  advisoryNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CatalogReferenceOption {
  itemId: string;
  titleEn: string;
  titleTh: string;
  category: 'residence' | 'land';
  path: string;
}

export const ESTATE_SHORTLIST_CATALOG: CatalogReferenceOption[] = [
  {
    itemId: 'land-collection',
    titleEn: 'LAND Collection — Bespoke Estate Plots',
    titleTh: 'แปลงที่ดิน — ขนาด 1.75–2 ไร่',
    category: 'land',
    path: '/masterplan',
  },
  {
    itemId: 'creston-i',
    titleEn: 'Creston I — Architectural Reference',
    titleTh: 'Creston I — บ้านตัวอย่างอ้างอิง',
    category: 'residence',
    path: '/collections/creston-i',
  },
  {
    itemId: 'creston-ii',
    titleEn: 'Creston II — Architectural Reference',
    titleTh: 'Creston II — บ้านตัวอย่างอ้างอิง',
    category: 'residence',
    path: '/collections/creston-ii',
  },
  {
    itemId: 'creston-iii',
    titleEn: 'Creston III — Architectural Reference',
    titleTh: 'Creston III — บ้านตัวอย่างอ้างอิง',
    category: 'residence',
    path: '/collections/creston-iii',
  },
  {
    itemId: 'creston-iv',
    titleEn: 'Creston IV — Architectural Reference',
    titleTh: 'Creston IV — บ้านตัวอย่างอ้างอิง',
    category: 'residence',
    path: '/collections/creston-iv',
  },
];

function timestampMs(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return 0;
}

export function generateEnquiryReferenceId(): string {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let suffix = '';
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    for (const b of bytes) {
      suffix += alphabet[b % alphabet.length];
    }
  } else {
    suffix = Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X');
  }
  return `TCH-${ymd}-${suffix}`;
}

export async function syncUserProfile(user: User, preferredLang: PreferredLang = 'en'): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeName =
    truncateBounded(user.displayName || user.email.split('@')[0] || 'Client', BLUEPRINT_LIMITS.displayNameMaxLength) ||
    'Client';
  const safeEmail = truncateBounded(user.email, BLUEPRINT_LIMITS.emailMaxLength);
  const safeLang: PreferredLang = preferredLang === 'th' ? 'th' : 'en';

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeName,
        email: safeEmail,
        preferredLang: safeLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      if (data.displayName !== safeName || data.preferredLang !== safeLang) {
        await updateDoc(ref, {
          displayName: safeName,
          preferredLang: safeLang,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CreateEnquiryInput {
  fullName: string;
  email: string;
  phone?: string;
  interest: EnquiryInterest;
  preferredDate?: string | null;
  preferredReferences?: string[];
  message: string;
  privacyAccepted: boolean;
  marketingConsent?: boolean;
  lang: PreferredLang;
}

export async function createFirestoreEnquiry(
  user: User,
  input: CreateEnquiryInput,
): Promise<{ referenceId: string; receivedAt: string }> {
  if (!user.emailVerified) {
    throw new Error('A verified Google account is required to save enquiries.');
  }

  const referenceId = generateEnquiryReferenceId();
  const path = `enquiries/${referenceId}`;

  const fullName = truncateBounded(input.fullName, BLUEPRINT_LIMITS.fullNameMaxLength);
  const email = truncateBounded(input.email, BLUEPRINT_LIMITS.emailMaxLength);
  const phone = truncateBounded(input.phone || '', BLUEPRINT_LIMITS.phoneMaxLength);
  const interest: EnquiryInterest =
    input.interest === 'viewing' || input.interest === 'both' ? input.interest : 'land';
  const rawDate = interest === 'land' ? '' : truncateBounded(input.preferredDate || '', BLUEPRINT_LIMITS.preferredDateMaxLength);
  const preferredDate = BLUEPRINT_PATTERNS.preferredDate.test(rawDate) ? rawDate : '';
  const preferredReferences = Array.isArray(input.preferredReferences)
    ? input.preferredReferences
        .map((r) => truncateBounded(String(r), BLUEPRINT_LIMITS.itemIdMaxLength))
        .filter((r) => BLUEPRINT_PATTERNS.id.test(r))
        .slice(0, BLUEPRINT_LIMITS.preferredReferencesMaxCount)
    : [];
  const message = truncateBounded(input.message, BLUEPRINT_LIMITS.messageMaxLength);
  const lang: PreferredLang = input.lang === 'th' ? 'th' : 'en';

  if (fullName.length < BLUEPRINT_LIMITS.fullNameMinLength) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!BLUEPRINT_PATTERNS.email.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (message.length < BLUEPRINT_LIMITS.messageMinLength) {
    throw new Error('Enquiry message is required.');
  }
  if (input.privacyAccepted !== true) {
    throw new Error('Privacy notice acceptance is required.');
  }

  try {
    await setDoc(doc(db, 'enquiries', referenceId), {
      referenceId,
      ownerId: user.uid,
      fullName,
      email,
      phone,
      interest,
      preferredDate,
      preferredReferences,
      message,
      privacyAccepted: true,
      marketingConsent: Boolean(input.marketingConsent),
      lang,
      status: 'submitted',
      advisoryNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return { referenceId, receivedAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function amendMyEnquiry(
  user: User,
  referenceId: string,
  patch: {
    phone?: string;
    preferredDate?: string;
    preferredReferences?: string[];
    message?: string;
    marketingConsent?: boolean;
  },
): Promise<void> {
  if (!user || !user.emailVerified) {
    throw new Error('A verified Google account is required to amend an enquiry.');
  }
  const path = `enquiries/${referenceId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof patch.phone === 'string') {
    payload.phone = truncateBounded(patch.phone, BLUEPRINT_LIMITS.phoneMaxLength);
  }
  if (typeof patch.preferredDate === 'string') {
    const raw = truncateBounded(patch.preferredDate, BLUEPRINT_LIMITS.preferredDateMaxLength);
    payload.preferredDate = raw === '' || BLUEPRINT_PATTERNS.preferredDate.test(raw) ? raw : '';
  }
  if (Array.isArray(patch.preferredReferences)) {
    payload.preferredReferences = patch.preferredReferences
      .map((r) => truncateBounded(String(r), BLUEPRINT_LIMITS.itemIdMaxLength))
      .filter((r) => BLUEPRINT_PATTERNS.id.test(r))
      .slice(0, BLUEPRINT_LIMITS.preferredReferencesMaxCount);
  }
  if (typeof patch.message === 'string') {
    const trimmed = truncateBounded(patch.message, BLUEPRINT_LIMITS.messageMaxLength);
    if (trimmed.length < BLUEPRINT_LIMITS.messageMinLength) {
      throw new Error('Enquiry message is required.');
    }
    payload.message = trimmed;
  }
  if (typeof patch.marketingConsent === 'boolean') {
    payload.marketingConsent = patch.marketingConsent;
  }

  try {
    await updateDoc(doc(db, 'enquiries', referenceId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEnquiryAdminStatus(
  enquiryId: string,
  status: EnquiryStatus,
  advisoryNote: string,
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  const boundedNote = truncateBounded(advisoryNote, BLUEPRINT_LIMITS.advisoryNoteMaxLength);
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      advisoryNote: boundedNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeMyEnquiries(
  uid: string,
  onData: (items: PrivateEnquiryRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'enquiries';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as PrivateEnquiryRecord)
        .sort((a, b) => timestampMs(b.createdAt) - timestampMs(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeAllEnquiries(
  onData: (items: PrivateEnquiryRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'enquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as PrivateEnquiryRecord);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeSavedCollections(
  uid: string,
  onData: (items: SavedCollectionRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/savedCollections`;
  const q = query(collection(db, 'users', uid, 'savedCollections'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as SavedCollectionRecord)
        .sort((a, b) => timestampMs(b.createdAt) - timestampMs(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function saveCollectionItem(
  user: User,
  item: { itemId: string; title: string; category: 'residence' | 'land'; note?: string },
): Promise<void> {
  const safeItemId = truncateBounded(item.itemId, BLUEPRINT_LIMITS.itemIdMaxLength);
  if (!BLUEPRINT_PATTERNS.id.test(safeItemId)) {
    throw new Error('Invalid item identifier.');
  }
  const path = `users/${user.uid}/savedCollections/${safeItemId}`;
  await syncUserProfile(user);
  try {
    await setDoc(doc(db, 'users', user.uid, 'savedCollections', safeItemId), {
      itemId: safeItemId,
      ownerId: user.uid,
      title: truncateBounded(item.title, BLUEPRINT_LIMITS.savedTitleMaxLength) || safeItemId,
      category: item.category === 'land' ? 'land' : 'residence',
      note: truncateBounded(item.note || '', BLUEPRINT_LIMITS.savedNoteMaxLength),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedCollectionItem(user: User, itemId: string): Promise<void> {
  const safeItemId = truncateBounded(itemId, BLUEPRINT_LIMITS.itemIdMaxLength);
  const path = `users/${user.uid}/savedCollections/${safeItemId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'savedCollections', safeItemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
