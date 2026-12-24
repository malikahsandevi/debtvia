'use client';

// Debtvia accounts: Firebase Auth (Google + email/password) and Firestore
// saved calculations. Optional — calculators work fully without login.
// With placeholder config the Firebase SDK is never loaded and the login
// button shows a clean "accounts coming soon" modal (no console errors).
import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Lock, User as UserIcon, X } from 'lucide-react';
import type { Auth, User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { FIREBASE_CONFIG, isFirebaseConfigured } from '@/lib/firebase-config';
import type { Debt } from '@/lib/finance';
import {
  clearAuthHint, clearSavedCache, loadAuthHint, loadSavedCache, saveAuthHint, saveSavedCache,
  type AuthHint,
} from '@/lib/local';
import { TextPromptModal } from './AppModal';

export interface CurrentCalculation {
  slug: string;
  calculatorName: string;
  inputs: Record<string, number>;
  debts: Debt[] | null;
  headline: string;
  headlineSub: string;
  url: string;
}

interface AuthBundle {
  auth: Auth;
  authMod: typeof import('firebase/auth');
}

interface FirebaseBundle extends AuthBundle {
  db: Firestore;
  fsMod: typeof import('firebase/firestore');
}

interface AuthContextValue {
  user: User | null;
  /** Cached signed-in identity for instant header rendering before (or
   *  without) loading the Firebase SDK. */
  authHint: AuthHint | null;
  /** False until Firebase reports the first auth state — prevents a
   *  logged-out flash for signed-in users on page load. */
  authReady: boolean;
  configured: boolean;
  signOutUser: () => Promise<void>;
  /** Re-render consumers after profile fields (displayName) change —
   *  Firebase mutates the User object without firing onAuthStateChanged. */
  refreshAuthUser: () => void;
  openAuth: () => void;
  toast: (msg: string) => void;
  registerCurrent: (calc: CurrentCalculation | null) => void;
  saveCurrent: () => Promise<void>;
  /** Auth SDK only — no Firestore download. */
  getAuthBundle: () => Promise<AuthBundle>;
  /** Auth + Firestore; Firestore SDK loads only when saved data is used. */
  getFirebase: () => Promise<FirebaseBundle>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

const ERRORS: Record<string, string> = {
  'auth/invalid-email': 'That email address does not look valid.',
  'auth/user-not-found': 'No account exists with that email. Try signing up instead.',
  'auth/wrong-password': 'Incorrect password. Try again or reset it below.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account with that email already exists. Sign in instead.',
  'auth/weak-password': 'Password is too weak — use at least 8 characters.',
  'auth/popup-closed-by-user': 'The Google sign-in window was closed before finishing.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled yet. Please try again later.',
  'auth/unauthorized-domain': 'Sign-in is not enabled for this web address yet. Please try again later.',
  'auth/requires-recent-login': 'For security, sign in again and then retry this change.',
  'auth/user-mismatch': 'That password does not match this account.',
  'auth/credential-already-in-use': 'That sign-in method is already linked to another account.',
};
export const humanError = (e: unknown): string =>
  ERRORS[(e as { code?: string })?.code ?? ''] || 'Something went wrong. Please try again.';

type ModalState =
  | { kind: 'closed' }
  | { kind: 'coming-soon' }
  | { kind: 'form'; mode: 'signin' | 'signup' }
  | { kind: 'account' };

export default function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [authHint, setAuthHint] = useState<AuthHint | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [, setAuthTick] = useState(0);
  const refreshAuthUser = useCallback(() => setAuthTick((t) => t + 1), []);
  const [modal, setModal] = useState<ModalState>({ kind: 'closed' });
  const [saveNameFor, setSaveNameFor] = useState<CurrentCalculation | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastShown, setToastShown] = useState(false);
  const authRef = useRef<Promise<AuthBundle> | null>(null);
  const firebaseRef = useRef<Promise<FirebaseBundle> | null>(null);
  const appRef = useRef<unknown>(null);
  const currentRef = useRef<CurrentCalculation | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg(msg);
    requestAnimationFrame(() => setToastShown(true));
    toastTimer.current = setTimeout(() => {
      setToastShown(false);
      setTimeout(() => setToastMsg(null), 350);
    }, 3400);
  }, []);

  // Firebase SDK is lazy: auth loads only when a signed-in hint exists,
  // on account pages, or when the visitor opens login/save. Firestore
  // loads only when saved calculations are actually read or written.
  const getAuthBundle = useCallback((): Promise<AuthBundle> => {
    if (!authRef.current) {
      authRef.current = (async () => {
        const [appMod, authMod] = await Promise.all([
          import('firebase/app'),
          import('firebase/auth'),
        ]);
        const app = appMod.initializeApp(FIREBASE_CONFIG);
        appRef.current = app;
        const auth = authMod.getAuth(app);
        authMod.onAuthStateChanged(auth, (u) => {
          setUser(u);
          setAuthReady(true);
          if (u) {
            const hint: AuthHint = {
              uid: u.uid,
              name: u.displayName || '',
              email: u.email || '',
              photo: u.photoURL || '',
            };
            setAuthHint(hint);
            saveAuthHint(hint);
          } else {
            setAuthHint(null);
            clearAuthHint();
          }
        });
        return { auth, authMod };
      })();
    }
    return authRef.current;
  }, []);

  const getFirebase = useCallback((): Promise<FirebaseBundle> => {
    if (!firebaseRef.current) {
      firebaseRef.current = (async () => {
        const bundle = await getAuthBundle();
        const fsMod = await import('firebase/firestore');
        const db = fsMod.getFirestore(appRef.current as never);
        return { ...bundle, db, fsMod };
      })();
    }
    return firebaseRef.current;
  }, [getAuthBundle]);

  // On load: render from the local auth hint instantly. Load the auth
  // SDK only if a hint exists or this is an account page — signed-out
  // visitors browsing calculators never download Firebase at all.
  useEffect(() => {
    if (!configured) {
      setAuthReady(true);
      return;
    }
    const hint = loadAuthHint();
    if (hint) setAuthHint(hint);
    const path = window.location.pathname;
    if (hint || path.startsWith('/saved') || path.startsWith('/profile')) {
      getAuthBundle().catch(() => setAuthReady(true));
    } else {
      setAuthReady(true);
    }
  }, [configured, getAuthBundle]);

  // If a session is discovered after the sign-in form opened, close it.
  useEffect(() => {
    if (user) setModal((m) => (m.kind === 'form' ? { kind: 'closed' } : m));
  }, [user]);

  const signOutUser = useCallback(async () => {
    const uid = user?.uid || authHint?.uid;
    const { auth, authMod } = await getAuthBundle();
    await authMod.signOut(auth);
    if (uid) clearSavedCache(uid);
    clearAuthHint();
    setAuthHint(null);
  }, [getAuthBundle, user, authHint]);

  const closeModal = useCallback(() => setModal({ kind: 'closed' }), []);

  useEffect(() => {
    if (modal.kind === 'closed') return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [modal.kind, closeModal]);

  const openAuth = useCallback(() => {
    if (!configured) { setModal({ kind: 'coming-soon' }); return; }
    if (user || authHint) {
      setModal({ kind: 'account' });
      getAuthBundle().catch(() => undefined);
      return;
    }
    // No hint: show the form and load auth in the background in case a
    // session exists from before hints were introduced.
    setModal({ kind: 'form', mode: 'signin' });
    getAuthBundle().catch(() => undefined);
  }, [configured, user, authHint, getAuthBundle]);

  const registerCurrent = useCallback((calc: CurrentCalculation | null) => {
    currentRef.current = calc;
  }, []);

  const saveCurrent = useCallback(async () => {
    if (!configured) { setModal({ kind: 'coming-soon' }); return; }
    if (!user) {
      // Load auth on demand — a session may exist even without a hint.
      try {
        const { auth } = await getAuthBundle();
        if (!auth.currentUser) {
          setModal({ kind: 'form', mode: 'signin' });
          toast('Log in to save this calculation.');
          return;
        }
      } catch {
        setModal({ kind: 'form', mode: 'signin' });
        return;
      }
    }
    const cur = currentRef.current;
    if (!cur) { toast('Run a calculation first.'); return; }
    setSaveNameFor(cur);
  }, [configured, user, toast, getAuthBundle]);

  const confirmSave = useCallback(async (name: string) => {
    const cur = saveNameFor;
    setSaveNameFor(null);
    if (!cur || !user) return;
    try {
      const { db, fsMod } = await getFirebase();
      const cleanName = name.trim() || cur.calculatorName;
      const ref = await fsMod.addDoc(fsMod.collection(db, 'users', user.uid, 'calculations'), {
        calculatorSlug: cur.slug,
        calculatorName: cur.calculatorName,
        name: cleanName,
        inputs: cur.inputs,
        debts: cur.debts || null,
        headline: cur.headline,
        headlineSub: cur.headlineSub,
        url: cur.url,
        createdAt: fsMod.serverTimestamp(),
      });
      // Update the local cache in place — no Firestore re-read. If no
      // cache exists yet, leave it absent so the Saved page does its
      // one session read and gets the complete list.
      const cache = loadSavedCache(user.uid);
      if (cache) {
        saveSavedCache(user.uid, [{
          id: ref.id,
          calculatorSlug: cur.slug,
          calculatorName: cur.calculatorName,
          name: cleanName,
          headline: cur.headline,
          headlineSub: cur.headlineSub,
          url: cur.url,
          debts: cur.debts || null,
          createdAtMs: Date.now(),
        }, ...cache]);
      }
      toast('Calculation saved to your account.');
    } catch {
      toast('Could not save. Check your connection and try again.');
    }
  }, [saveNameFor, user, getFirebase, toast]);

  const value: AuthContextValue = {
    user, authHint, authReady, configured, signOutUser, refreshAuthUser, openAuth, toast,
    registerCurrent, saveCurrent, getAuthBundle, getFirebase,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {saveNameFor && (
        <TextPromptModal
          title="Save this calculation"
          subtitle="Give it a name so you can find it later in your saved calculations."
          label="Calculation name"
          initialValue={`${saveNameFor.calculatorName} — ${saveNameFor.headline}`}
          submitLabel="Save calculation"
          icon="save"
          maxLength={80}
          onSubmit={confirmSave}
          onClose={() => setSaveNameFor(null)}
        />
      )}
      {modal.kind !== 'closed' && (
        <div
          className="auth-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button type="button" className="auth-close" aria-label="Close" onClick={closeModal}>
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
            {modal.kind === 'coming-soon' && (
              <>
                <div className="auth-icon"><Lock size={26} strokeWidth={1.9} aria-hidden="true" /></div>
                <h2 id="auth-title">Accounts coming soon</h2>
                <p className="auth-sub">
                  Saving calculations to your own account is on the way. Every calculator is fully
                  free to use right now — no account needed. Use “Copy share link” to keep any calculation.
                </p>
                <button type="button" className="btn w-full justify-center" onClick={closeModal}>
                  Keep calculating
                </button>
              </>
            )}
            {modal.kind === 'account' && (user || authHint) && (
              <>
                <h2 id="auth-title">Your account</h2>
                <p className="auth-sub">Signed in as <strong>{user?.email || authHint?.email || ''}</strong></p>
                <Link
                  className="btn w-full justify-center"
                  style={{ marginBottom: 11 }}
                  href="/profile/"
                  onClick={closeModal}
                >
                  View profile
                </Link>
                <Link
                  className="btn btn-ghost w-full justify-center"
                  style={{ marginBottom: 11 }}
                  href="/saved/"
                  onClick={closeModal}
                >
                  My saved calculations
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost w-full justify-center"
                  onClick={async () => {
                    await signOutUser();
                    closeModal();
                    toast('Signed out.');
                  }}
                >
                  Sign out
                </button>
              </>
            )}
            {modal.kind === 'form' && (
              <AuthForm
                mode={modal.mode}
                setMode={(mode) => setModal({ kind: 'form', mode })}
                getFirebase={getAuthBundle}
                closeModal={closeModal}
                toast={toast}
                refreshAuthUser={refreshAuthUser}
              />
            )}
          </div>
        </div>
      )}
      {toastMsg && <div className={`toast${toastShown ? ' show' : ''}`}>{toastMsg}</div>}
    </AuthContext.Provider>
  );
}

function AuthForm({
  mode, setMode, getFirebase, closeModal, toast, refreshAuthUser,
}: {
  mode: 'signin' | 'signup';
  setMode: (mode: 'signin' | 'signup') => void;
  getFirebase: () => Promise<AuthBundle>;
  closeModal: () => void;
  toast: (msg: string) => void;
  refreshAuthUser: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const google = async () => {
    try {
      const { auth, authMod } = await getFirebase();
      await authMod.signInWithPopup(auth, new authMod.GoogleAuthProvider());
      closeModal();
      toast('Signed in. Your calculations can now be saved.');
    } catch (e) { setError(humanError(e)); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (mode === 'signup' && cleanName.length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (mode === 'signup' && cleanName.length > 22) {
      setError('Name is too long — use 22 characters or fewer.');
      return;
    }
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Password is too short — use at least 8 characters.');
      return;
    }
    try {
      const { auth, authMod } = await getFirebase();
      if (mode === 'signin') {
        await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
        closeModal();
        toast('Welcome back!');
      } else {
        const cred = await authMod.createUserWithEmailAndPassword(auth, email.trim(), password);
        let nameSaved = true;
        try {
          await authMod.updateProfile(cred.user, { displayName: cleanName });
          await cred.user.reload();
          refreshAuthUser();
        } catch {
          nameSaved = false;
        }
        closeModal();
        toast(nameSaved
          ? 'Account created. Happy calculating!'
          : 'Account created. Add your name from your profile page.');
      }
    } catch (ex) { setError(humanError(ex)); }
  };

  const reset = async () => {
    if (!email.trim()) { setError('Enter your email above first, then tap “Forgot password?”.'); return; }
    try {
      const { auth, authMod } = await getFirebase();
      await authMod.sendPasswordResetEmail(auth, email.trim());
      setError('');
      toast('Password reset email sent. Check your inbox.');
    } catch (ex) { setError(humanError(ex)); }
  };

  return (
    <>
      <h2 id="auth-title">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
      <p className="auth-sub">Save calculations and reopen them anytime. Calculators stay free without an account.</p>
      <button type="button" className="btn btn-ghost auth-google" onClick={google}>
        <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
        </svg>
        Continue with Google
      </button>
      <div className="auth-divider"><span>or with email</span></div>
      <form onSubmit={submit} noValidate>
        {mode === 'signup' && (
          <label className="auth-label">
            Full name
            <span className="auth-field">
              <UserIcon size={18} strokeWidth={2} aria-hidden="true" className="auth-field-icon" />
              <input
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={22}
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </span>
            <span className="char-count">{name.length}/22</span>
          </label>
        )}
        <label className="auth-label">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="auth-label">
          Password
          <span className="auth-pass">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              maxLength={128}
              minLength={mode === 'signup' ? 8 : undefined}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="auth-eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={19} strokeWidth={2} aria-hidden="true" /> : <Eye size={19} strokeWidth={2} aria-hidden="true" />}
            </button>
          </span>
        </label>
        <div className="auth-error" role="alert">{error}</div>
        <button type="submit" className="btn w-full justify-center">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      {mode === 'signin' && (
        <button type="button" className="auth-link" id="auth-reset" onClick={reset}>
          Forgot password?
        </button>
      )}
      <p className="auth-switch">
        {mode === 'signin' ? (
          <>New to Debtvia?{' '}
            <button type="button" className="auth-link" onClick={() => setMode('signup')}>
              Create an account
            </button>
          </>
        ) : (
          <>Already have an account?{' '}
            <button type="button" className="auth-link" onClick={() => setMode('signin')}>
              Sign in
            </button>
          </>
        )}
      </p>
    </>
  );
}
