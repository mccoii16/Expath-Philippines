import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  WORKSPACE_FIREBASE_CONFIG,
  WORKSPACE_OAUTH_SCOPES,
} from './workspaceOAuthConfig';

const WORKSPACE_APP_NAME = 'expath-google-sheets-oauth';

let sheetsApp: FirebaseApp | null = null;
let sheetsAuth: Auth | null = null;

function getSheetsAuthInstance(): Auth {
  if (!sheetsAuth) {
    const existing = getApps().find((a) => a.name === WORKSPACE_APP_NAME);
    sheetsApp =
      existing ?? initializeApp(WORKSPACE_FIREBASE_CONFIG, WORKSPACE_APP_NAME);
    sheetsAuth = getAuth(sheetsApp);
  }
  return sheetsAuth;
}

const sheetsProvider = new GoogleAuthProvider();
for (const scope of WORKSPACE_OAUTH_SCOPES) {
  sheetsProvider.addScope(scope);
}
sheetsProvider.setCustomParameters({
  prompt: 'consent select_account',
});

// Strictly in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;
let cachedUserEmail: string | null = null;

export function initSheetsAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
): () => void {
  const authInstance = getSheetsAuthInstance();
  return onAuthStateChanged(authInstance, (user: User | null) => {
    if (user) {
      cachedUserEmail = user.email ?? null;
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      cachedUserEmail = null;
      onAuthFailure?.();
    }
  });
}

export async function signInGoogleSheets(): Promise<{
  user: User;
  accessToken: string;
}> {
  const authInstance = getSheetsAuthInstance();
  try {
    isSigningIn = true;
    const result = await signInWithPopup(authInstance, sheetsProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        'Google did not return a Google Sheets access token. Please try signing in again and grant spreadsheet access.'
      );
    }
    cachedAccessToken = credential.accessToken;
    cachedUserEmail = result.user.email ?? null;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: string }).code)
        : '';
    if (code === 'auth/unauthorized-domain') {
      const host =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : 'this domain';
      throw new Error(
        `This domain (${host}) is not authorized for Google Sheets OAuth on Firebase project "${WORKSPACE_FIREBASE_CONFIG.projectId}". Add "${host}" in Firebase Console → ${WORKSPACE_FIREBASE_CONFIG.projectId} → Authentication → Settings → Authorized domains.`
      );
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
}

export function getSheetsAccessToken(): string | null {
  return cachedAccessToken;
}

export function getSheetsSignedInEmail(): string | null {
  return cachedUserEmail;
}

export function clearSheetsAccessToken(): void {
  cachedAccessToken = null;
}

export async function disconnectGoogleSheets(): Promise<void> {
  const authInstance = getSheetsAuthInstance();
  cachedAccessToken = null;
  cachedUserEmail = null;
  await signOut(authInstance);
}
