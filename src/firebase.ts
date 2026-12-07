import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import appletFirebaseConfig from '../firebase-applet-config.json';

export interface ParsedFirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  firestoreDatabaseId?: string;
}

/**
 * Accepts either valid JSON or the raw JavaScript snippet copied straight from
 * Firebase Console (e.g. `const firebaseConfig = { apiKey: "...", ... };`).
 */
export function parseFirebaseConfigSnippet(raw: string): ParsedFirebaseWebConfig | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1. Try direct JSON first
  try {
    const obj = JSON.parse(trimmed) as Record<string, unknown>;
    if (obj && typeof obj.apiKey === 'string' && typeof obj.projectId === 'string') {
      return {
        apiKey: obj.apiKey.trim(),
        authDomain:
          typeof obj.authDomain === 'string' && obj.authDomain.trim()
            ? obj.authDomain.trim()
            : `${obj.projectId.trim()}.firebaseapp.com`,
        projectId: obj.projectId.trim(),
        storageBucket:
          typeof obj.storageBucket === 'string' && obj.storageBucket.trim()
            ? obj.storageBucket.trim()
            : `${obj.projectId.trim()}.firebasestorage.app`,
        messagingSenderId:
          typeof obj.messagingSenderId === 'string' ? obj.messagingSenderId.trim() : '',
        appId: typeof obj.appId === 'string' ? obj.appId.trim() : '',
        measurementId: typeof obj.measurementId === 'string' ? obj.measurementId.trim() : '',
        firestoreDatabaseId:
          typeof obj.firestoreDatabaseId === 'string' && obj.firestoreDatabaseId.trim()
            ? obj.firestoreDatabaseId.trim()
            : '(default)',
      };
    }
  } catch {
    // Fall through to JS object literal extraction
  }

  // 2. Extract key: "value" pairs safely from raw Firebase Console JS snippet
  const extractField = (key: string): string => {
    const match = trimmed.match(
      new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"'\\n\\r]+)["']`)
    );
    return match ? match[1].trim() : '';
  };

  const apiKey = extractField('apiKey');
  const projectId = extractField('projectId');
  if (!apiKey || !projectId) return null;

  return {
    apiKey,
    authDomain: extractField('authDomain') || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: extractField('storageBucket') || `${projectId}.firebasestorage.app`,
    messagingSenderId: extractField('messagingSenderId'),
    appId: extractField('appId'),
    measurementId: extractField('measurementId'),
    firestoreDatabaseId: extractField('firestoreDatabaseId') || '(default)',
  };
}

const env = import.meta.env;
const parsedSingleConfig =
  typeof env.VITE_FIREBASE_CONFIG === 'string' && env.VITE_FIREBASE_CONFIG.trim()
    ? parseFirebaseConfigSnippet(env.VITE_FIREBASE_CONFIG)
    : null;

const hasIndividualEnvConfig = Boolean(
  env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID
);
const hasEnvFirebaseConfig = Boolean(parsedSingleConfig || hasIndividualEnvConfig);

const resolvedFirebaseConfig = parsedSingleConfig
  ? parsedSingleConfig
  : hasIndividualEnvConfig
    ? {
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain:
          env.VITE_FIREBASE_AUTH_DOMAIN || `${env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        storageBucket:
          env.VITE_FIREBASE_STORAGE_BUCKET ||
          `${env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
        messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: env.VITE_FIREBASE_APP_ID || '',
        measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || '',
      }
    : appletFirebaseConfig;

const resolvedDatabaseId = hasEnvFirebaseConfig
  ? (
      env.VITE_FIREBASE_DATABASE_ID ||
      parsedSingleConfig?.firestoreDatabaseId ||
      '(default)'
    ).trim()
  : appletFirebaseConfig.firestoreDatabaseId || '(default)';

export const FIREBASE_CONFIG_SOURCE: 'vercel-env' | 'applet-config' = hasEnvFirebaseConfig
  ? 'vercel-env'
  : 'applet-config';
export const ACTIVE_FIREBASE_PROJECT_ID: string = resolvedFirebaseConfig.projectId || '';
export const ACTIVE_FIREBASE_DATABASE_ID: string = resolvedDatabaseId;
export const IS_REMIX_UNPROVISIONED: boolean =
  ACTIVE_FIREBASE_PROJECT_ID === 'remixed-project-id' || !ACTIVE_FIREBASE_PROJECT_ID;

const app = initializeApp(resolvedFirebaseConfig);

// Pass explicit database ID (uses '(default)' on standard Firebase Spark projects via Vercel env vars,
// or the provisioned database ID from firebase-applet-config.json in AI Studio).
export const db =
  resolvedDatabaseId && resolvedDatabaseId !== '(default)'
    ? getFirestore(app, resolvedDatabaseId)
    : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Scope bootstrapped template author email strictly to the original database ID so remixed
// AI Studio copies and external Vercel deployments always start 100% isolated with 1-click Claim Admin.
const ORIGINAL_TEMPLATE_DATABASE_ID = 'ai-studio-d07a2adb-4f30-497d-b03c-fb104385df8d';
export const BOOTSTRAPPED_ADMIN_EMAIL: string = hasEnvFirebaseConfig
  ? (env.VITE_ADMIN_EMAIL || '').trim().toLowerCase()
  : ACTIVE_FIREBASE_DATABASE_ID === ORIGINAL_TEMPLATE_DATABASE_ID
    ? 'applemusicgoy1@gmail.com'
    : '';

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
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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
    if (typeof window !== 'undefined' && sessionStorage.getItem('civicpulse_fb_conn_checked') === '1') {
      return;
    }
    await getDocFromServer(doc(db, 'test', 'connection'));
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('civicpulse_fb_conn_checked', '1');
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
    }
  }
}

void testConnection();
