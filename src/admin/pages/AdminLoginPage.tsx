import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAdminAuth } from '../AdminAuthContext';

export function AdminLoginPage() {
  const {
    status,
    firebaseUser,
    authError,
    unauthorizedReason,
    loginWithGoogle,
    loginWithEmail,
    sendResetEmail,
    logout,
    clearAuthError,
  } = useAdminAuth();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  if (status === 'authorized') {
    return <Navigate to={fromPath} replace />;
  }

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setResetSent(false);
    if (!email.trim()) return;

    setSubmitting(true);
    try {
      if (resetMode) {
        await sendResetEmail(email);
        setResetSent(true);
      } else {
        await loginWithEmail(email, password);
      }
    } catch {
      // Error surfaced via authError
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      // Error surfaced via authError
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#091224] relative flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle architectural line accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:56px_56px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-1/4 w-[420px] h-[420px] rounded-full bg-[#1B2B4B]/50 blur-3xl"
      />

      <main className="relative w-full max-w-[440px]">
        <div className="bg-[#FAFAF8] text-[#101C34] rounded-xl border border-white/15 shadow-2xl p-7 sm:p-9 space-y-6">
          {/* Official Logo & Portal Title */}
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <BrandLogo variant="dark" size="header" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#101C34]">
                Expath Management Portal
              </h1>
              <p className="text-xs text-[#4A5262] leading-relaxed">
                <Lock
                  size={12}
                  aria-hidden="true"
                  className="inline-block align-[-2px] mr-1.5 text-[#4A5262]"
                />
                Restricted to authorized Expath Philippines personnel
              </p>
            </div>
          </div>

          {status === 'loading' ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-sm text-[#4A5262]">
              <Loader2 size={22} className="animate-spin text-[#101C34]" />
              <span>Verifying session...</span>
            </div>
          ) : status === 'unauthorized' ? (
            <div className="space-y-5">
              <div
                role="alert"
                className="p-4 rounded-lg border border-rose-200 bg-rose-50 text-rose-900 space-y-2"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <ShieldAlert size={17} aria-hidden="true" />
                  <span>Access Denied</span>
                </div>
                <p className="text-xs leading-relaxed">
                  {unauthorizedReason ||
                    'Your account does not have permission to access this portal.'}
                </p>
                {firebaseUser?.email ? (
                  <p className="text-xs text-rose-700 pt-1">
                    Signed in as: <span className="font-medium">{firebaseUser.email}</span>
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => void logout()}
                className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#101C34] text-white text-sm font-medium hover:bg-[#1B2B4B] transition-colors cursor-pointer"
              >
                <LogOut size={15} />
                <span>Sign Out & Switch Account</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {authError ? (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-900 text-xs flex items-start gap-2.5 leading-relaxed"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              ) : null}

              {resetSent ? (
                <div
                  role="status"
                  className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs flex items-start gap-2.5 leading-relaxed"
                >
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    If an authorized password account exists for that email, a password reset
                    link has been sent.
                  </span>
                </div>
              ) : null}

              {!resetMode ? (
                <>
                  <button
                    type="button"
                    disabled={googleSubmitting || submitting}
                    onClick={() => void handleGoogleSignIn()}
                    className="w-full h-11 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#101C34] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors shadow-2xs disabled:opacity-60 cursor-pointer"
                  >
                    {googleSubmitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.94H1.28v3.1A12 12 0 0 0 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.83 3.6-4.94 6.72-4.94z"
                        />
                      </svg>
                    )}
                    <span>Continue with Google</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400">
                      or sign in with email
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>
                </>
              ) : null}

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#101C34] mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-[#101C34] placeholder:text-slate-400 focus:border-[#101C34] focus:outline-none"
                  />
                </div>

                {!resetMode ? (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-semibold text-[#101C34]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          clearAuthError();
                          setResetSent(false);
                          setResetMode(true);
                        }}
                        className="text-xs font-medium text-[#1B2B4B] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-slate-300 bg-white text-sm text-[#101C34] placeholder:text-slate-400 focus:border-[#101C34] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || googleSubmitting}
                  className="w-full h-11 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                  <span>
                    {resetMode ? 'Send Password Reset Link' : 'Sign In to Portal'}
                  </span>
                </button>

                {resetMode ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearAuthError();
                      setResetSent(false);
                      setResetMode(false);
                    }}
                    className="w-full text-xs font-medium text-[#4A5262] hover:text-[#101C34] py-1 cursor-pointer"
                  >
                    Back to sign in
                  </button>
                ) : null}
              </form>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          Expath Philippine Visa Consultancy · Internal Operations Portal
        </p>
      </main>
    </div>
  );
}
