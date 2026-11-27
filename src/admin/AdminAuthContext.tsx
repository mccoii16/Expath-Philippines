import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, FIREBASE_PROJECT_ID, googleProvider } from '../lib/firebase';
import {
  ensureInitialSuperAdminRecord,
  fetchCrmUserByEmail,
  recordUserLogin,
  updateOwnCrmProfile,
  type CrmActor,
} from '../lib/crmService';
import {
  INITIAL_SUPER_ADMIN_EMAIL,
  type CrmUser,
  type ThemePreference,
} from '../lib/crmTypes';
import { getRolePermissions, type RolePermissions } from '../lib/crmPermissions';

export type AdminAuthStatus =
  | 'loading'
  | 'unauthenticated'
  | 'unauthorized'
  | 'authorized';

interface AdminAuthContextValue {
  status: AdminAuthStatus;
  firebaseUser: User | null;
  crmUser: CrmUser | null;
  actor: CrmActor | null;
  permissions: RolePermissions;
  authError: string | null;
  unauthorizedReason: string | null;
  theme: 'light' | 'dark';
  setTheme: (next: 'light' | 'dark') => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

const THEME_STORAGE_KEY = 'expath_admin_theme';

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: string }).code)
      : '';

  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before completing authentication.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Browser blocked the Google sign-in popup. Please allow popups for this site and retry.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Invalid email or password. Verify your credentials or sign in with Google.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In or enable Email/Password under Authentication → Sign-in method.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many login attempts. Please wait a few minutes before trying again.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'this domain';
    return `This domain (${host}) is not authorized for sign-in on Firebase project "${FIREBASE_PROJECT_ID}". Add "${host}" in Firebase Console → ${FIREBASE_PROJECT_ID} → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  return err instanceof Error ? err.message : 'Unable to complete authentication.';
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AdminAuthStatus>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [crmUser, setCrmUser] = useState<CrmUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unauthorizedReason, setUnauthorizedReason] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const applyTheme = useCallback(
    (next: 'light' | 'dark', persistToProfile: boolean = true) => {
      setThemeState(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      if (persistToProfile && crmUser) {
        void updateOwnCrmProfile(crmUser, { themePreference: next as ThemePreference }).catch(
          () => {}
        );
      }
    },
    [crmUser]
  );

  const resolveAuthorization = useCallback(async (user: User | null) => {
    setFirebaseUser(user);
    setUnauthorizedReason(null);

    if (!user) {
      setCrmUser(null);
      setStatus('unauthenticated');
      return;
    }

    const email = (user.email ?? '').trim().toLowerCase();
    if (!email || !user.emailVerified) {
      setCrmUser(null);
      setUnauthorizedReason(
        'Your email address must be verified before accessing the Expath Management Portal.'
      );
      setStatus('unauthorized');
      return;
    }

    try {
      let profile: CrmUser | null = null;
      if (email === INITIAL_SUPER_ADMIN_EMAIL) {
        profile = await ensureInitialSuperAdminRecord({
          uid: user.uid,
          email,
          displayName: user.displayName,
        });
      } else {
        profile = await fetchCrmUserByEmail(email);
        if (profile && profile.status === 'active') {
          await recordUserLogin(profile, user.uid);
        }
      }

      if (!profile || profile.status !== 'active') {
        setCrmUser(null);
        setUnauthorizedReason(
          profile?.status === 'inactive'
            ? 'This staff account has been deactivated. Contact the Super Administrator.'
            : 'This account is not authorized to access the Expath Management Portal.'
        );
        setStatus('unauthorized');
        return;
      }

      setCrmUser(profile);
      if (profile.themePreference === 'dark' || profile.themePreference === 'light') {
        setThemeState(profile.themePreference);
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, profile.themePreference);
        } catch {
          // Ignore storage errors
        }
      }
      setStatus('authorized');
    } catch (err) {
      console.error('Authorization check failed:', err);
      setCrmUser(null);
      setUnauthorizedReason(
        'Access could not be verified against Expath staff directory. Please contact the Super Administrator.'
      );
      setStatus('unauthorized');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      void resolveAuthorization(user);
    });
    return () => unsub();
  }, [resolveAuthorization]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      throw err;
    }
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      throw err;
    }
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setCrmUser(null);
    setStatus('unauthenticated');
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser?.email) return;
    const latest = await fetchCrmUserByEmail(firebaseUser.email);
    if (latest && latest.status === 'active') {
      setCrmUser(latest);
    }
  }, [firebaseUser]);

  const actor = useMemo<CrmActor | null>(() => {
    if (!firebaseUser || !crmUser) return null;
    return {
      uid: firebaseUser.uid,
      email: crmUser.email,
      name: crmUser.name,
      role: crmUser.role,
    };
  }, [firebaseUser, crmUser]);

  const permissions = useMemo(
    () => getRolePermissions(crmUser?.role),
    [crmUser?.role]
  );

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      firebaseUser,
      crmUser,
      actor,
      permissions,
      authError,
      unauthorizedReason,
      theme,
      setTheme: (next) => applyTheme(next, true),
      loginWithGoogle,
      loginWithEmail,
      sendResetEmail,
      logout,
      refreshProfile,
      clearAuthError: () => setAuthError(null),
    }),
    [
      status,
      firebaseUser,
      crmUser,
      actor,
      permissions,
      authError,
      unauthorizedReason,
      theme,
      applyTheme,
      loginWithGoogle,
      loginWithEmail,
      sendResetEmail,
      logout,
      refreshProfile,
    ]
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
