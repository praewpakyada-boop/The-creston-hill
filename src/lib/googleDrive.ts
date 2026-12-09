import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const GOOGLE_DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
] as const;

export const GOOGLE_DOCS_SCOPES = [
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/documents.readonly',
] as const;

export const GOOGLE_WORKSPACE_SCOPES = [
  ...GOOGLE_DRIVE_SCOPES,
  ...GOOGLE_DOCS_SCOPES,
] as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of GOOGLE_WORKSPACE_SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Keep OAuth access token strictly in memory — never persist to localStorage or sessionStorage.
let cachedAccessToken: string | null = null;

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
}

export interface GoogleDocContent {
  documentId: string;
  title: string;
  revisionId?: string;
  plainText: string;
  endIndex: number;
  webViewLink: string;
}

interface DocsParagraphElement {
  textRun?: { content?: string };
}

interface DocsStructuralElement {
  endIndex?: number;
  paragraph?: {
    elements?: DocsParagraphElement[];
  };
  table?: {
    tableRows?: Array<{
      tableCells?: Array<{
        content?: DocsStructuralElement[];
      }>;
    }>;
  };
}

export interface RawGoogleDoc {
  documentId?: string;
  title?: string;
  revisionId?: string;
  body?: {
    content?: DocsStructuralElement[];
  };
}

export function extractGoogleDocText(doc: RawGoogleDoc): { plainText: string; endIndex: number } {
  const chunks: string[] = [];
  let maxEndIndex = 1;

  const walk = (elements?: DocsStructuralElement[]) => {
    if (!Array.isArray(elements)) return;
    for (const el of elements) {
      if (typeof el.endIndex === 'number' && el.endIndex > maxEndIndex) {
        maxEndIndex = el.endIndex;
      }
      if (el.paragraph?.elements) {
        for (const pe of el.paragraph.elements) {
          if (pe.textRun?.content) {
            chunks.push(pe.textRun.content);
          }
        }
      }
      if (el.table?.tableRows) {
        for (const row of el.table.tableRows) {
          for (const cell of row.tableCells ?? []) {
            walk(cell.content);
          }
        }
      }
    }
  };

  walk(doc.body?.content);
  return {
    plainText: chunks.join('').replace(/\n{3,}/g, '\n\n').trim(),
    endIndex: maxEndIndex,
  };
}

export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google Workspace access token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getGoogleAccessToken(): string | null {
  return cachedAccessToken;
}

export function getCurrentGoogleUser(): User | null {
  return auth.currentUser;
}

export async function googleSignOut(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

async function workspaceFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('AUTH_REQUIRED');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) {
    cachedAccessToken = null;
    throw new Error('AUTH_EXPIRED');
  }
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(errText || `Google Workspace request failed (${response.status})`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export async function listDriveFiles(options: {
  search?: string;
  category?: 'all' | 'gdocs' | 'folders' | 'docs' | 'media';
  pageSize?: number;
} = {}): Promise<DriveFile[]> {
  const clauses: string[] = ['trashed = false'];
  const trimmed = (options.search ?? '').trim().replace(/'/g, "\\'");
  if (trimmed) {
    clauses.push(`name contains '${trimmed}'`);
  }
  if (options.category === 'gdocs') {
    clauses.push("mimeType = 'application/vnd.google-apps.document'");
  } else if (options.category === 'folders') {
    clauses.push("mimeType = 'application/vnd.google-apps.folder'");
  } else if (options.category === 'docs') {
    clauses.push(
      "(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'application/pdf')",
    );
  } else if (options.category === 'media') {
    clauses.push("(mimeType contains 'image/' or mimeType contains 'video/')");
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: String(options.pageSize ?? 24),
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink)',
  });

  const data = await workspaceFetch<{ files?: DriveFile[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
  );
  return data.files ?? [];
}

export async function createDriveFolder(name: string): Promise<DriveFile> {
  return workspaceFetch<DriveFile>(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        mimeType: 'application/vnd.google-apps.folder',
      }),
    },
  );
}

export async function uploadDriveFile(file: File): Promise<DriveFile> {
  const metadata = { name: file.name, mimeType: file.type || 'application/octet-stream' };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  return workspaceFetch<DriveFile>(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink',
    {
      method: 'POST',
      body: form,
    },
  );
}

export async function trashDriveFile(fileId: string): Promise<DriveFile> {
  return workspaceFetch<DriveFile>(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,name,trashed`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    },
  );
}

export async function getGoogleDoc(documentId: string): Promise<GoogleDocContent> {
  const raw = await workspaceFetch<RawGoogleDoc>(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`,
  );
  const { plainText, endIndex } = extractGoogleDocText(raw);
  const id = raw.documentId || documentId;
  return {
    documentId: id,
    title: raw.title || 'Untitled document',
    revisionId: raw.revisionId,
    plainText,
    endIndex,
    webViewLink: `https://docs.google.com/document/d/${encodeURIComponent(id)}/edit`,
  };
}

export async function createGoogleDoc(title: string, initialText = ''): Promise<GoogleDocContent> {
  const created = await workspaceFetch<RawGoogleDoc>(
    'https://docs.googleapis.com/v1/documents',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim() }),
    },
  );

  const documentId = created.documentId;
  if (!documentId) {
    throw new Error('Google Docs did not return a document ID.');
  }

  const trimmedBody = initialText.trim();
  if (trimmedBody) {
    await workspaceFetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: `${trimmedBody}\n`,
              },
            },
          ],
        }),
      },
    );
  }

  return getGoogleDoc(documentId);
}

export async function appendTextToGoogleDoc(documentId: string, text: string): Promise<GoogleDocContent> {
  const current = await getGoogleDoc(documentId);
  const insertIndex = Math.max(1, current.endIndex - 1);
  const prefix = current.plainText.length > 0 ? '\n\n' : '';
  const payloadText = `${prefix}${text.trim()}\n`;

  await workspaceFetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: insertIndex },
              text: payloadText,
            },
          },
        ],
      }),
    },
  );

  return getGoogleDoc(documentId);
}
