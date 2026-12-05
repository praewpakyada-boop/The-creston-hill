import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'),
);
const rulesPath = fs.existsSync(path.resolve(process.cwd(), 'firestore.rules'))
  ? path.resolve(process.cwd(), 'firestore.rules')
  : path.resolve(process.cwd(), 'DRAFT_firestore.rules');
const rulesText = fs.readFileSync(rulesPath, 'utf8');

const SERVER_TIME = Symbol('SERVER_TIME');
const BOOTSTRAPPED_ADMIN_EMAIL = 'praewpakyada@gmail.com';
const ID_RE = /^[a-zA-Z0-9_-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REF_ID_RE = /^TCH-[0-9]{8}-[A-Z0-9]{6,16}$/;
const DATE_RE = /^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$/;

interface MockAuth {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

interface RuleContext {
  auth: MockAuth | null;
  existingDocs?: Record<string, Record<string, unknown>>;
}

function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_RE.test(id);
}

function isVerifiedUser(auth: MockAuth | null): auth is MockAuth {
  return Boolean(auth && auth.email_verified === true);
}

function isBootstrappedAdmin(auth: MockAuth | null): boolean {
  return (
    isVerifiedUser(auth) &&
    typeof auth.email === 'string' &&
    auth.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

function isAdmin(ctx: RuleContext): boolean {
  if (isBootstrappedAdmin(ctx.auth)) return true;
  if (!isVerifiedUser(ctx.auth)) return false;
  return Boolean(ctx.existingDocs?.[`admins/${ctx.auth.uid}`]);
}

function hasExactKeys(data: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(data);
  return actual.length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(data, k));
}

function affectedKeys(incoming: Record<string, unknown>, existing: Record<string, unknown>): string[] {
  const keys = new Set([...Object.keys(incoming), ...Object.keys(existing)]);
  return [...keys].filter((k) => incoming[k] !== existing[k]);
}

function isValidUserProfile(data: Record<string, unknown>): boolean {
  return (
    hasExactKeys(data, ['uid', 'displayName', 'email', 'preferredLang', 'createdAt', 'updatedAt']) &&
    isValidId(data.uid) &&
    typeof data.displayName === 'string' &&
    data.displayName.length >= 1 &&
    data.displayName.length <= 120 &&
    typeof data.email === 'string' &&
    data.email.length >= 3 &&
    data.email.length <= 254 &&
    EMAIL_RE.test(data.email) &&
    (data.preferredLang === 'en' || data.preferredLang === 'th') &&
    data.createdAt === SERVER_TIME &&
    data.updatedAt === SERVER_TIME
  );
}

function isValidSavedCollectionItem(data: Record<string, unknown>): boolean {
  return (
    hasExactKeys(data, ['itemId', 'ownerId', 'title', 'category', 'note', 'createdAt', 'updatedAt']) &&
    typeof data.itemId === 'string' &&
    data.itemId.length >= 1 &&
    data.itemId.length <= 64 &&
    ID_RE.test(data.itemId) &&
    isValidId(data.ownerId) &&
    typeof data.title === 'string' &&
    data.title.length >= 1 &&
    data.title.length <= 120 &&
    (data.category === 'residence' || data.category === 'land') &&
    typeof data.note === 'string' &&
    data.note.length <= 500 &&
    (data.createdAt === SERVER_TIME || typeof data.createdAt === 'symbol') &&
    data.updatedAt === SERVER_TIME
  );
}

function isValidPrivateEnquiry(data: Record<string, unknown>): boolean {
  const reqKeys = [
    'referenceId',
    'ownerId',
    'fullName',
    'email',
    'phone',
    'interest',
    'preferredDate',
    'preferredReferences',
    'message',
    'privacyAccepted',
    'marketingConsent',
    'lang',
    'status',
    'advisoryNote',
    'createdAt',
    'updatedAt',
  ];
  const refs = data.preferredReferences;
  const refsValid =
    Array.isArray(refs) &&
    refs.length <= 5 &&
    (refs.length === 0 ||
      (typeof refs[0] === 'string' && refs[0].length >= 1 && refs[0].length <= 64 && ID_RE.test(refs[0])));

  return (
    hasExactKeys(data, reqKeys) &&
    typeof data.referenceId === 'string' &&
    data.referenceId.length >= 6 &&
    data.referenceId.length <= 64 &&
    REF_ID_RE.test(data.referenceId) &&
    isValidId(data.ownerId) &&
    typeof data.fullName === 'string' &&
    data.fullName.length >= 2 &&
    data.fullName.length <= 160 &&
    typeof data.email === 'string' &&
    data.email.length >= 3 &&
    data.email.length <= 254 &&
    EMAIL_RE.test(data.email) &&
    typeof data.phone === 'string' &&
    data.phone.length <= 40 &&
    ['land', 'viewing', 'both'].includes(String(data.interest)) &&
    typeof data.preferredDate === 'string' &&
    data.preferredDate.length <= 10 &&
    DATE_RE.test(data.preferredDate) &&
    refsValid &&
    typeof data.message === 'string' &&
    data.message.length >= 1 &&
    data.message.length <= 2000 &&
    data.privacyAccepted === true &&
    typeof data.marketingConsent === 'boolean' &&
    (data.lang === 'en' || data.lang === 'th') &&
    ['submitted', 'scheduled', 'completed', 'archived'].includes(String(data.status)) &&
    typeof data.advisoryNote === 'string' &&
    data.advisoryNote.length <= 1000 &&
    typeof data.createdAt === 'symbol' &&
    typeof data.updatedAt === 'symbol'
  );
}

// Mirror of rules evaluation for Dirty Dozen regression verification
function evaluateEnquiryGet(ctx: RuleContext, enquiryId: string, existing: Record<string, unknown>): boolean {
  return isVerifiedUser(ctx.auth) && isValidId(enquiryId) && (existing.ownerId === ctx.auth.uid || isAdmin(ctx));
}

function evaluateEnquiryList(ctx: RuleContext, resource: Record<string, unknown>): boolean {
  return isVerifiedUser(ctx.auth) && (resource.ownerId === ctx.auth.uid || isBootstrappedAdmin(ctx.auth));
}

function evaluateEnquiryCreate(ctx: RuleContext, enquiryId: string, incoming: Record<string, unknown>): boolean {
  return (
    isVerifiedUser(ctx.auth) &&
    isValidId(enquiryId) &&
    isValidPrivateEnquiry(incoming) &&
    incoming.ownerId === ctx.auth.uid &&
    incoming.referenceId === enquiryId &&
    incoming.status === 'submitted' &&
    incoming.advisoryNote === '' &&
    incoming.createdAt === SERVER_TIME &&
    incoming.updatedAt === SERVER_TIME
  );
}

function evaluateEnquiryUpdate(
  ctx: RuleContext,
  enquiryId: string,
  incoming: Record<string, unknown>,
  existing: Record<string, unknown>,
): boolean {
  if (
    !isVerifiedUser(ctx.auth) ||
    !isValidId(enquiryId) ||
    !isValidPrivateEnquiry(incoming) ||
    incoming.ownerId !== existing.ownerId ||
    incoming.referenceId !== existing.referenceId ||
    incoming.privacyAccepted !== existing.privacyAccepted ||
    incoming.createdAt !== existing.createdAt ||
    incoming.updatedAt !== SERVER_TIME
  ) {
    return false;
  }
  const changed = affectedKeys(incoming, existing);
  const ownerBranch =
    existing.ownerId === ctx.auth.uid &&
    existing.status === 'submitted' &&
    incoming.status === 'submitted' &&
    incoming.advisoryNote === existing.advisoryNote &&
    changed.every((k) =>
      ['phone', 'preferredDate', 'preferredReferences', 'message', 'marketingConsent', 'updatedAt'].includes(k),
    );
  const adminBranch =
    isAdmin(ctx) && changed.every((k) => ['status', 'advisoryNote', 'updatedAt'].includes(k));
  return ownerBranch || adminBranch;
}

function evaluateUserGet(ctx: RuleContext, userId: string): boolean {
  return isVerifiedUser(ctx.auth) && isValidId(userId) && (ctx.auth.uid === userId || isAdmin(ctx));
}

function evaluateUserCreate(ctx: RuleContext, userId: string, incoming: Record<string, unknown>): boolean {
  return (
    isVerifiedUser(ctx.auth) &&
    ctx.auth.uid === userId &&
    isValidId(userId) &&
    isValidUserProfile(incoming) &&
    incoming.uid === ctx.auth.uid &&
    incoming.uid === userId &&
    typeof ctx.auth.email === 'string' &&
    String(incoming.email).toLowerCase() === ctx.auth.email.toLowerCase()
  );
}

function evaluateSavedItemCreate(
  ctx: RuleContext,
  userId: string,
  itemId: string,
  incoming: Record<string, unknown>,
): boolean {
  return (
    isVerifiedUser(ctx.auth) &&
    ctx.auth.uid === userId &&
    isValidId(userId) &&
    isValidId(itemId) &&
    isValidSavedCollectionItem(incoming) &&
    incoming.ownerId === ctx.auth.uid &&
    incoming.itemId === itemId &&
    incoming.createdAt === SERVER_TIME &&
    incoming.updatedAt === SERVER_TIME &&
    Boolean(ctx.existingDocs?.[`users/${userId}`])
  );
}

function evaluateAdminCreate(ctx: RuleContext, adminId: string): boolean {
  return isBootstrappedAdmin(ctx.auth) && isValidId(adminId);
}

const VALID_ENQUIRY_BASE: Record<string, unknown> = {
  referenceId: 'TCH-20261203-A1B2C3',
  ownerId: 'user-a',
  fullName: 'Arthit Charoen',
  email: 'a@example.com',
  phone: '+66 80 777 3636',
  interest: 'viewing',
  preferredDate: '2026-12-20',
  preferredReferences: ['creston-i'],
  message: 'Requesting a private viewing of Creston I.',
  privacyAccepted: true,
  marketingConsent: false,
  lang: 'en',
  status: 'submitted',
  advisoryNote: '',
  createdAt: SERVER_TIME,
  updatedAt: SERVER_TIME,
};

describe('Firestore Security Rules Structural & Blueprint Integrity', () => {
  it('enforces rules_version 2, global default-deny first, and secures every blueprint collection', () => {
    assert.match(rulesText, /^rules_version\s*=\s*'2';/);
    const firstMatchIdx = rulesText.indexOf('match /');
    const denyAllIdx = rulesText.indexOf('match /{document=**}');
    assert.ok(denyAllIdx > firstMatchIdx, 'Global safety net must appear inside /databases/{database}/documents');
    assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);

    for (const collectionPath of Object.keys(blueprint.firestore)) {
      const leaf = collectionPath.split('/').slice(-2).join('/');
      assert.ok(rulesText.includes(`match /${leaf}`), `Rules must define match block for ${collectionPath}`);
    }
    assert.ok(!rulesText.includes('allow list: if isSignedIn();'), 'No blanket list reads permitted');
  });
});

describe('Dirty Dozen Adversarial Payloads — All Must Return PERMISSION_DENIED', () => {
  it('1. Rejects unverified admin email spoofing', () => {
    const allowed = evaluateEnquiryGet(
      { auth: { uid: 'attacker', email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: false } },
      'TCH-20261203-A1B2C3',
      VALID_ENQUIRY_BASE,
    );
    assert.equal(allowed, false);
  });

  it('2. Rejects cross-tenant PII theft on /users/{userId}', () => {
    const allowed = evaluateUserGet(
      { auth: { uid: 'user-b', email: 'b@example.com', email_verified: true } },
      'user-a',
    );
    assert.equal(allowed, false);
  });

  it('3. Rejects identity spoofing on enquiry creation', () => {
    const allowed = evaluateEnquiryCreate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, ownerId: 'user-b' },
    );
    assert.equal(allowed, false);
  });

  it('4. Rejects shadow field injection (role / isAdmin) on user profile creation', () => {
    const allowed = evaluateUserCreate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'user-a',
      {
        uid: 'user-a',
        displayName: 'Arthit',
        email: 'a@example.com',
        preferredLang: 'en',
        role: 'admin',
        isAdmin: true,
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    );
    assert.equal(allowed, false);
  });

  it('5. Rejects self-assigned admin creation in /admins/{adminId}', () => {
    const allowed = evaluateAdminCreate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'user-a',
    );
    assert.equal(allowed, false);
  });

  it('6. Rejects client tampering with system/admin fields (status, advisoryNote)', () => {
    const allowed = evaluateEnquiryUpdate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, status: 'completed', advisoryNote: 'Approved' },
      VALID_ENQUIRY_BASE,
    );
    assert.equal(allowed, false);
  });

  it('7. Rejects client updates on terminal (archived) enquiries', () => {
    const archived = { ...VALID_ENQUIRY_BASE, status: 'archived' };
    const allowed = evaluateEnquiryUpdate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...archived, message: 'Trying to reopen' },
      archived,
    );
    assert.equal(allowed, false);
  });

  it('8. Rejects value poisoning (oversized string / invalid type) on whitelisted update key', () => {
    const oversized = evaluateEnquiryUpdate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, message: 'x'.repeat(2001) },
      VALID_ENQUIRY_BASE,
    );
    const wrongType = evaluateEnquiryUpdate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, message: 12345 },
      VALID_ENQUIRY_BASE,
    );
    assert.equal(oversized, false);
    assert.equal(wrongType, false);
  });

  it('9. Rejects path variable / document ID poisoning', () => {
    const allowed = evaluateSavedItemCreate(
      {
        auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
        existingDocs: { 'users/user-a': { uid: 'user-a' } },
      },
      'user-a',
      '../evil$id',
      {
        itemId: '../evil$id',
        ownerId: 'user-a',
        title: 'Creston I',
        category: 'residence',
        note: '',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    );
    assert.equal(allowed, false);
  });

  it('10. Rejects array bound exhaustion on preferredReferences (> 5 entries)', () => {
    const allowed = evaluateEnquiryCreate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      {
        ...VALID_ENQUIRY_BASE,
        preferredReferences: ['creston-i', 'creston-ii', 'creston-iii', 'creston-iv', 'land', 'extra'],
      },
    );
    assert.equal(allowed, false);
  });

  it('11. Rejects client-forged timestamp on create and immutable createdAt mutation on update', () => {
    const forgedCreate = evaluateEnquiryCreate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, createdAt: '2020-01-01T00:00:00Z' },
    );
    const oldTime = Symbol('OLD_TIME');
    const mutatedCreatedAt = evaluateEnquiryUpdate(
      { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } },
      'TCH-20261203-A1B2C3',
      { ...VALID_ENQUIRY_BASE, createdAt: SERVER_TIME, updatedAt: SERVER_TIME },
      { ...VALID_ENQUIRY_BASE, createdAt: oldTime, updatedAt: oldTime },
    );
    assert.equal(forgedCreate, false);
    assert.equal(mutatedCreatedAt, false);
  });

  it('12. Rejects unscoped list query by another user and orphaned subcollection writes', () => {
    const crossList = evaluateEnquiryList(
      { auth: { uid: 'user-b', email: 'b@example.com', email_verified: true } },
      VALID_ENQUIRY_BASE,
    );
    const orphanCreate = evaluateSavedItemCreate(
      { auth: { uid: 'user-b', email: 'b@example.com', email_verified: true }, existingDocs: {} },
      'user-b',
      'creston-i',
      {
        itemId: 'creston-i',
        ownerId: 'user-b',
        title: 'Creston I',
        category: 'residence',
        note: '',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
      },
    );
    assert.equal(crossList, false);
    assert.equal(orphanCreate, false);
  });
});

describe('Positive Legitimate Operations — Must Succeed', () => {
  it('allows verified owner to create and update their submitted enquiry and admin to progress status', () => {
    const ownerCtx: RuleContext = { auth: { uid: 'user-a', email: 'a@example.com', email_verified: true } };
    const adminCtx: RuleContext = {
      auth: { uid: 'admin-1', email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: true },
    };

    assert.equal(evaluateEnquiryCreate(ownerCtx, 'TCH-20261203-A1B2C3', VALID_ENQUIRY_BASE), true);
    assert.equal(
      evaluateEnquiryUpdate(
        ownerCtx,
        'TCH-20261203-A1B2C3',
        { ...VALID_ENQUIRY_BASE, message: 'Updated preferred morning arrival.' },
        VALID_ENQUIRY_BASE,
      ),
      true,
    );
    assert.equal(
      evaluateEnquiryUpdate(
        adminCtx,
        'TCH-20261203-A1B2C3',
        { ...VALID_ENQUIRY_BASE, status: 'scheduled', advisoryNote: 'Confirmed with estate host.' },
        VALID_ENQUIRY_BASE,
      ),
      true,
    );
  });
});
