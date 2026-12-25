'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, Bookmark, Calculator, CalendarDays, Eye, EyeOff, FolderOpen, KeyRound, LoaderCircle, MonitorSmartphone,
  HardDrive, LogOut, Mail, Pencil, ShieldCheck, Trash2, TriangleAlert, UserRound, X,
} from 'lucide-react';
import { humanError, useAuth } from './AuthProvider';
import { clearLocalData, clearSavedCache, loadSavedCache, markSavedSynced, saveSavedCache } from '@/lib/local';
import { ConfirmModal } from './AppModal';
import { useI18n } from '@/lib/i18n';

function initialsOf(name: string): string {
  return name.split(/[\s@.]+/).filter(Boolean).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join('') || '?';
}

export default function ProfileClient() {
  const { user, authReady, configured, openAuth, toast, getAuthBundle, getFirebase, signOutUser, refreshAuthUser } = useAuth();
  const { t } = useI18n();
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [countFailed, setCountFailed] = useState(false);

  // Edit display name
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameBusy, setNameBusy] = useState(false);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Change password (email/password accounts)
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Delete account
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [deletePw, setDeletePw] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Count comes from the on-device cache. Firestore is read only when
  // there is no cache yet (first visit), and that read fills the cache
  // so the Saved page will not need another one this session.
  const loadCount = useCallback(async () => {
    if (!user) return;
    const cache = loadSavedCache(user.uid);
    if (cache) {
      setSavedCount(cache.length);
      setCountFailed(false);
      return;
    }
    try {
      const { db, fsMod } = await getFirebase();
      const snap = await fsMod.getDocs(fsMod.query(
        fsMod.collection(db, 'users', user.uid, 'calculations'),
        fsMod.orderBy('createdAt', 'desc'),
      ));
      saveSavedCache(user.uid, snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          calculatorSlug: data.calculatorSlug || '',
          calculatorName: data.calculatorName || '',
          name: data.name || '',
          headline: data.headline || '',
          headlineSub: data.headlineSub || '',
          url: data.url || '',
          debts: data.debts ?? null,
          createdAtMs: data.createdAt?.toDate ? data.createdAt.toDate().getTime() : null,
        };
      }));
      markSavedSynced(user.uid);
      setSavedCount(snap.size);
      setCountFailed(false);
    } catch {
      setCountFailed(true);
    }
  }, [user, getFirebase]);

  useEffect(() => { loadCount(); }, [loadCount]);

  useEffect(() => {
    if (!deleteOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDeleteOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [deleteOpen]);

  if (!authReady) {
    return (
      <div className="no-results empty-state" role="status" aria-label="Loading your profile">
        <LoaderCircle className="spin" size={30} strokeWidth={2} aria-hidden="true" />
        <p style={{ marginTop: 14 }}>Loading your profile…</p>
      </div>
    );
  }

  if (!configured || !user) {
    return (
      <div className="no-results empty-state">
        <span className="empty-icon"><UserRound size={26} strokeWidth={2} aria-hidden="true" /></span>
        <h3>{configured ? 'Log in to view your profile' : 'Accounts coming soon'}</h3>
        <p>
          {configured
            ? 'Your profile, saved calculations and account settings live behind your login. Calculators stay free without an account.'
            : 'Accounts are not switched on yet. All calculators remain free to use.'}
        </p>
        <p style={{ marginTop: 14 }}>
          {configured ? (
            <button type="button" className="btn" onClick={openAuth}>{t('login')}</button>
          ) : (
            <Link className="btn" href="/#calculators">Browse calculators</Link>
          )}
        </p>
      </div>
    );
  }

  const providerIds = user.providerData.map((p) => p.providerId);
  const isGoogle = providerIds.includes('google.com');
  const isPassword = providerIds.includes('password');
  const providerLabel = isGoogle && isPassword
    ? 'Google and email'
    : isGoogle ? 'Google' : 'Email and password';
  const displayName = user.displayName?.trim() || '';
  const memberSince = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    })
    : null;

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    const clean = nameDraft.trim().replace(/\s+/g, ' ');
    if (clean.length < 2) {
      setNameMsg({ ok: false, text: 'Enter a name of at least 2 characters.' });
      return;
    }
    if (clean.length > 22) {
      setNameMsg({ ok: false, text: 'Name is too long — use 22 characters or fewer.' });
      return;
    }
    setNameBusy(true);
    setNameMsg(null);
    try {
      const { authMod } = await getAuthBundle();
      await authMod.updateProfile(user, { displayName: clean });
      await user.reload();
      refreshAuthUser();
      setEditingName(false);
      setNameMsg({ ok: true, text: 'Name updated.' });
      toast('Name updated.');
    } catch (ex) {
      setNameMsg({ ok: false, text: humanError(ex) });
    } finally {
      setNameBusy(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPw || !newPw) {
      setPwMsg({ ok: false, text: 'Enter your current and new password.' });
      return;
    }
    if (newPw.length < 8) {
      setPwMsg({ ok: false, text: 'New password is too weak — use at least 8 characters.' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ ok: false, text: 'New password and confirmation do not match.' });
      return;
    }
    if (!user.email) return;
    setPwBusy(true);
    setPwMsg(null);
    try {
      const { authMod } = await getAuthBundle();
      const cred = authMod.EmailAuthProvider.credential(user.email, currentPw);
      await authMod.reauthenticateWithCredential(user, cred);
      await authMod.updatePassword(user, newPw);
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      setPwMsg({ ok: true, text: 'Password changed.' });
      toast('Password changed.');
    } catch (ex) {
      setPwMsg({ ok: false, text: humanError(ex) });
    } finally {
      setPwBusy(false);
    }
  };

  const deleteAccount = async () => {
    setDeleteBusy(true);
    setDeleteError('');
    try {
      const { db, authMod, fsMod } = await getFirebase();
      // Reauthenticate first so the delete cannot fail on a stale session.
      if (isPassword && user.email) {
        if (!deletePw) {
          setDeleteError('Enter your password to confirm.');
          setDeleteBusy(false);
          return;
        }
        const cred = authMod.EmailAuthProvider.credential(user.email, deletePw);
        await authMod.reauthenticateWithCredential(user, cred);
      } else if (isGoogle) {
        await authMod.reauthenticateWithPopup(user, new authMod.GoogleAuthProvider());
      }
      // Best-effort: remove saved calculations and the user document.
      // Cached IDs avoid a Firestore read; only fetch when no cache.
      try {
        const cache = loadSavedCache(user.uid);
        const ids = cache
          ? cache.map((d) => d.id)
          : (await fsMod.getDocs(fsMod.collection(db, 'users', user.uid, 'calculations'))).docs.map((d) => d.id);
        await Promise.all(ids.map((id) =>
          fsMod.deleteDoc(fsMod.doc(db, 'users', user.uid, 'calculations', id))));
        await fsMod.deleteDoc(fsMod.doc(db, 'users', user.uid)).catch(() => undefined);
        clearSavedCache(user.uid);
      } catch { /* account deletion below is the important part */ }
      await authMod.deleteUser(user);
      setDeleteOpen(false);
      toast('Your account has been deleted.');
      window.location.href = '/';
    } catch (ex) {
      setDeleteError(humanError(ex));
      setDeleteBusy(false);
    }
  };

  const pwField = (
    label: string,
    value: string,
    setValue: (v: string) => void,
    autoComplete: string,
  ) => (
    <label className="auth-label">
      {label}
      <span className="auth-pass">
        <input
          type={showPw ? 'text' : 'password'}
          autoComplete={autoComplete}
          maxLength={128}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button
          type="button"
          className="auth-eye"
          aria-label={showPw ? 'Hide passwords' : 'Show passwords'}
          onClick={() => setShowPw((v) => !v)}
        >
          {showPw
            ? <EyeOff size={19} strokeWidth={2} aria-hidden="true" />
            : <Eye size={19} strokeWidth={2} aria-hidden="true" />}
        </button>
      </span>
    </label>
  );

  return (
    <div className="profile">
      {/* Identity */}
      <div className="profile-card profile-identity">
        {user.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="profile-avatar" src={user.photoURL} alt="" width={84} height={84} referrerPolicy="no-referrer" />
        ) : (
          <span className="profile-avatar profile-initials" aria-hidden="true">
            {initialsOf(displayName || user.email || '?')}
          </span>
        )}
        <div className="profile-identity-main">
          <h2 data-no-translate>{displayName || 'Your account'}</h2>
          <p className="profile-email">
            <Mail size={15} strokeWidth={2} aria-hidden="true" /> {user.email}
            {user.emailVerified && (
              <span className="profile-verified">
                <BadgeCheck size={15} strokeWidth={2} aria-hidden="true" /> Verified
              </span>
            )}
          </p>
          <p className="profile-meta">
            <span><ShieldCheck size={15} strokeWidth={2} aria-hidden="true" /> Signed in with {providerLabel}</span>
            {memberSince && (
              <span><CalendarDays size={15} strokeWidth={2} aria-hidden="true" /> Member since {memberSince}</span>
            )}
          </p>
          {!displayName && (
            <p className="profile-hint">Add your name below so Debtvia can greet you properly.</p>
          )}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm profile-signout"
          onClick={async () => { await signOutUser(); toast('Signed out.'); }}
        >
          <LogOut size={16} strokeWidth={2} aria-hidden="true" /> Sign out
        </button>
      </div>

      <div className="profile-grid">
        <div className="profile-col">
          {/* Password */}
          <div className="profile-card profile-card-password">
            <h3><KeyRound size={18} strokeWidth={2} aria-hidden="true" /> {t('password')}</h3>
            {isPassword ? (
              <form onSubmit={changePassword} noValidate>
                {pwField('Current password', currentPw, setCurrentPw, 'current-password')}
                {pwField('New password', newPw, setNewPw, 'new-password')}
                {pwField('Confirm new password', confirmPw, setConfirmPw, 'new-password')}
                {pwMsg && (
                  <p className={pwMsg.ok ? 'form-ok' : 'auth-error'} role="alert">{pwMsg.text}</p>
                )}
                <button type="submit" className="btn btn-sm" disabled={pwBusy}>
                  {pwBusy ? '…' : t('changePassword')}
                </button>
              </form>
            ) : (
              <p className="profile-card-text">
                You sign in with Google, so your password is managed by Google — there is
                no Debtvia password to change.
              </p>
            )}
          </div>
        </div>
        <div className="profile-col">
          {/* Display name */}
          <div className="profile-card profile-card-display">
            <h3><UserRound size={18} strokeWidth={2} aria-hidden="true" /> {t('displayName')}</h3>
            {editingName ? (
              <form onSubmit={saveName} noValidate>
                <label className="auth-label">
                  Full name
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={22}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    autoFocus
                  />
                  <span className="char-count">{nameDraft.length}/22</span>
                </label>
                {nameMsg && (
                  <p className={nameMsg.ok ? 'form-ok' : 'auth-error'} role="alert">{nameMsg.text}</p>
                )}
                <div className="profile-actions">
                  <button type="submit" className="btn btn-sm" disabled={nameBusy}>
                    {nameBusy ? 'Saving…' : 'Save name'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={nameBusy}
                    onClick={() => { setEditingName(false); setNameMsg(null); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="profile-card-text">
                  {displayName || 'No name set yet — add one so your account feels like yours.'}
                </p>
                {nameMsg && (
                  <p className={nameMsg.ok ? 'form-ok' : 'auth-error'} role="alert">{nameMsg.text}</p>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setNameDraft(displayName); setNameMsg(null); setEditingName(true); }}
                >
                  <Pencil size={15} strokeWidth={2} aria-hidden="true" /> {displayName ? 'Edit name' : 'Add your name'}
                </button>
              </>
            )}
          </div>
          {/* Danger zone */}
          <div className="profile-card profile-danger profile-card-danger">
            <h3><TriangleAlert size={18} strokeWidth={2} aria-hidden="true" /> Danger zone</h3>
            <p className="profile-card-text">
              Deleting your account permanently removes your login and every saved
              calculation. This cannot be undone.
            </p>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => { setDeleteError(''); setDeletePw(''); setDeleteOpen(true); }}
            >
              <Trash2 size={15} strokeWidth={2} aria-hidden="true" /> {t('deleteAccount')}
            </button>
          </div>
        </div>
      </div>

        {/* Saved calculations summary */}
        <div className="profile-card profile-card-saved">
          <div className="profile-saved-head">
            <span className="profile-saved-head-icon" aria-hidden="true">
              <Bookmark size={19} strokeWidth={2} />
            </span>
            <h3>Saved calculations</h3>
          </div>
          <div className="profile-saved-grid">
            <div className="profile-saved-count">
              {countFailed ? (
                <>
                  <p className="profile-saved-status">Could not load your saved count.</p>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={loadCount}>Try again</button>
                </>
              ) : savedCount === null ? (
                <p className="profile-saved-status" role="status">
                  <LoaderCircle className="spin" size={17} strokeWidth={2} aria-hidden="true" /> Loading…
                </p>
              ) : (
                <>
                  <p className="profile-count">{savedCount}</p>
                  <p className="profile-saved-count-label">
                    {savedCount === 1 ? 'calculation saved to your account.' : 'calculations saved to your account.'}
                  </p>
                </>
              )}
              <Link className="btn btn-sm profile-saved-btn" href="/saved/">
                {t('saved')} <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
            <div className="profile-saved-text">
              <p className="profile-saved-intro">
                Saved calculations keep your numbers and result together, so you can
                pick up a payoff plan later instead of typing everything again.
              </p>
              <ul className="profile-saved-points">
                <li>
                  <span className="profile-saved-point-icon" aria-hidden="true">
                    <Calculator size={18} strokeWidth={2} />
                  </span>
                  <span>Run any calculator, then choose <strong>Save calculation</strong> under the result and give it a name.</span>
                </li>
                <li>
                  <span className="profile-saved-point-icon" aria-hidden="true">
                    <MonitorSmartphone size={18} strokeWidth={2} />
                  </span>
                  <span>They are stored with your account, so signing in on another phone or computer shows the same list.</span>
                </li>
                <li>
                  <span className="profile-saved-point-icon" aria-hidden="true">
                    <FolderOpen size={18} strokeWidth={2} />
                  </span>
                  <span>Open one from your Saved page to review it, change the numbers, rename it or delete it.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Data stored on this device */}
        <div className="profile-card profile-card-local">
          <h3><HardDrive size={18} strokeWidth={2} aria-hidden="true" /> Data on this device</h3>
          <p className="profile-card-text">
            Calculator inputs, recently used calculators, recent searches and a copy of your
            saved list are stored in this browser so Debtvia opens instantly and asks Firebase
            as little as possible. Clearing removes that on-device data only — your account and
            saved calculations in Firebase stay untouched.
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setClearOpen(true)}>
            <Trash2 size={15} strokeWidth={2} aria-hidden="true" /> Clear local data
          </button>
        </div>

      {clearOpen && (
        <ConfirmModal
          title="Clear data on this device?"
          message="Calculator inputs, recent calculators, recent searches and the cached saved list stored in this browser will be removed. Your account and saved calculations in Firebase are not affected."
          confirmLabel="Clear local data"
          onClose={() => setClearOpen(false)}
          onConfirm={() => {
            clearLocalData();
            setClearOpen(false);
            toast('Local data cleared.');
          }}
        />
      )}

      {deleteOpen && (
        <div
          className="auth-overlay"
          onClick={(e) => { if (e.target === e.currentTarget && !deleteBusy) setDeleteOpen(false); }}
        >
          <div className="auth-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <button
              type="button"
              className="auth-close"
              aria-label="Close"
              disabled={deleteBusy}
              onClick={() => setDeleteOpen(false)}
            >
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <span className="empty-icon warn" style={{ marginBottom: 16 }}>
              <TriangleAlert size={26} strokeWidth={2} aria-hidden="true" />
            </span>
            <h2 id="delete-title">Delete your account?</h2>
            <p className="auth-sub">
              This permanently deletes your Debtvia account
              {savedCount !== null && savedCount > 0
                ? ` and your ${savedCount} saved ${savedCount === 1 ? 'calculation' : 'calculations'}`
                : ' and any saved calculations'}
              . It cannot be undone.
            </p>
            {isPassword && (
              <label className="auth-label">
                Enter your password to confirm
                <input
                  type="password"
                  autoComplete="current-password"
                  maxLength={128}
                  value={deletePw}
                  onChange={(e) => setDeletePw(e.target.value)}
                  autoFocus
                />
              </label>
            )}
            {isGoogle && !isPassword && (
              <p className="profile-card-text">
                You will be asked to confirm with Google before anything is deleted.
              </p>
            )}
            {deleteError && <p className="auth-error" role="alert">{deleteError}</p>}
            <div className="profile-actions">
              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={deleteBusy}
                onClick={deleteAccount}
              >
                {deleteBusy ? 'Deleting…' : 'Yes, delete my account'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={deleteBusy}
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
