'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import {
  loadSavedCache, markSavedSynced, saveSavedCache, savedSyncedThisSession,
  type CachedSavedCalc,
} from '@/lib/local';
import { useI18n } from '@/lib/i18n';
import { Bookmark, FolderOpen, LayoutGrid, List, LoaderCircle, Pencil, Trash2, TriangleAlert } from 'lucide-react';
import { ConfirmModal, TextPromptModal } from './AppModal';
import { AdSlot } from './AdBanner';

type SavedCalc = CachedSavedCalc;

export default function SavedList() {
  const { user, authReady, configured, openAuth, toast, getFirebase } = useAuth();
  const { t } = useI18n();
  const [docs, setDocs] = useState<SavedCalc[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [renaming, setRenaming] = useState<SavedCalc | null>(null);
  const [deleting, setDeleting] = useState<SavedCalc | null>(null);
  const [view, setView] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    try {
      if (localStorage.getItem('debtvia-saved-view') === 'grid') setView('grid');
    } catch { /* storage unavailable */ }
  }, []);

  const changeView = (next: 'list' | 'grid') => {
    setView(next);
    try { localStorage.setItem('debtvia-saved-view', next); } catch { /* storage unavailable */ }
  };

  // Local-first: show the on-device cache instantly; read Firestore at
  // most once per browser session to sync, then serve from cache.
  // Mutations below update state + cache in place — never a re-read.
  const load = useCallback(async (force = false) => {
    if (!configured || !user) return;
    const cache = loadSavedCache(user.uid);
    if (cache) setDocs(cache);
    if (!force && cache && savedSyncedThisSession(user.uid)) {
      setFailed(false);
      return;
    }
    try {
      const { db, fsMod } = await getFirebase();
      const q = fsMod.query(
        fsMod.collection(db, 'users', user.uid, 'calculations'),
        fsMod.orderBy('createdAt', 'desc'),
      );
      const snap = await fsMod.getDocs(q);
      const list: SavedCalc[] = snap.docs.map((d) => {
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
      });
      setDocs(list);
      saveSavedCache(user.uid, list);
      markSavedSynced(user.uid);
      setFailed(false);
    } catch {
      if (!cache) setFailed(true);
    }
  }, [configured, user, getFirebase]);

  useEffect(() => { load(); }, [load]);

  const applyLocal = useCallback((next: SavedCalc[]) => {
    setDocs(next);
    if (user) saveSavedCache(user.uid, next);
  }, [user]);

  if (!authReady) {
    return (
      <div className="no-results empty-state" role="status">
        <LoaderCircle className="spin" size={30} strokeWidth={2} aria-hidden="true" />
        <p style={{ marginTop: 14 }}>Loading your saved calculations…</p>
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="no-results empty-state">
        <h3>Accounts coming soon</h3>
        <p>
          Saving calculations needs an account, and accounts are not switched on yet.
          All calculators remain free to use.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn" href="/#calculators">Browse calculators</Link>
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="no-results empty-state">
        <span className="empty-icon"><Bookmark size={26} strokeWidth={2} aria-hidden="true" /></span>
        <h3>Log in to see your saved calculations</h3>
        <p>Your saved scenarios live in your account and are only visible to you.</p>
        <p style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={openAuth}>{t('login')}</button>
        </p>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="no-results empty-state">
        <span className="empty-icon warn"><TriangleAlert size={26} strokeWidth={2} aria-hidden="true" /></span>
        <h3>Could not load your saved calculations</h3>
        <p>Check your connection and try again.</p>
        <p style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={() => load(true)}>Try again</button>
        </p>
      </div>
    );
  }
  if (docs === null) {
    return (
      <div className="no-results empty-state" role="status">
        <LoaderCircle className="spin" size={30} strokeWidth={2} aria-hidden="true" />
        <p style={{ marginTop: 14 }}>Loading your saved calculations…</p>
      </div>
    );
  }
  if (docs.length === 0) {
    return (
      <div className="no-results empty-state">
        <span className="empty-icon"><Bookmark size={26} strokeWidth={2} aria-hidden="true" /></span>
        <h3>Nothing saved yet</h3>
        <p>Open any calculator, set your numbers, and tap “Save calculation”.</p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn" href="/#calculators">Browse calculators</Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="saved-toolbar">
        <div className="saved-toolbar-text">
          <h2>Saved calculations</h2>
          <p>
            {docs.length} {docs.length === 1 ? 'scenario' : 'scenarios'} saved to your account —
            reopen any of them to pick up exactly where you left off.
          </p>
        </div>
        <div className="saved-view-toggle" role="group" aria-label="Saved calculations view">
          <button
            type="button"
            className={view === 'list' ? 'active' : ''}
            aria-pressed={view === 'list'}
            onClick={() => changeView('list')}
          >
            <List size={16} strokeWidth={2} aria-hidden="true" /> List
          </button>
          <button
            type="button"
            className={view === 'grid' ? 'active' : ''}
            aria-pressed={view === 'grid'}
            onClick={() => changeView('grid')}
          >
            <LayoutGrid size={16} strokeWidth={2} aria-hidden="true" /> Grid
          </button>
        </div>
      </div>
      <div className={view === 'grid' ? 'saved-grid' : 'saved-list'}>
      {docs.map((d, index) => {
        const when = d.createdAtMs
          ? new Date(d.createdAtMs).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
          : '';
        return (
          <Fragment key={d.id}>
          <div className="saved-card">
            <div className="saved-main">
              <span className="tag">{d.calculatorName || 'Calculator'}</span>
              <h3 data-no-translate>{d.name}</h3>
              <p className="saved-headline">{d.headline}</p>
              <p className="small">
                {d.headlineSub}{when ? ` · Saved ${when}` : ''}
              </p>
            </div>
            <div className="saved-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (d.debts) localStorage.setItem('debtvia-restore-debts', JSON.stringify(d.debts));
                  window.location.href = d.url || `/calculators/${d.calculatorSlug}/`;
                }}
              >
                <FolderOpen size={15} strokeWidth={2} aria-hidden="true" /> Reopen
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setRenaming(d)}
              >
                <Pencil size={15} strokeWidth={2} aria-hidden="true" /> Rename
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setDeleting(d)}
              >
                <Trash2 size={15} strokeWidth={2} aria-hidden="true" /> Delete
              </button>
            </div>
          </div>
          {(index + 1) % 6 === 0 && index + 1 < docs.length && (
            <div className="saved-feed-ad">
              <AdSlot kind="box" />
            </div>
          )}
          </Fragment>
        );
      })}
      </div>
      {renaming && (
        <TextPromptModal
          title="Rename calculation"
          label="Calculation name"
          initialValue={renaming.name || ''}
          submitLabel="Save name"
          icon="rename"
          maxLength={80}
          onClose={() => setRenaming(null)}
          onSubmit={async (clean) => {
            const target = renaming;
            setRenaming(null);
            const { db, fsMod } = await getFirebase();
            await fsMod.updateDoc(fsMod.doc(db, 'users', user.uid, 'calculations', target.id), { name: clean });
            applyLocal((docs || []).map((d) => (d.id === target.id ? { ...d, name: clean } : d)));
            toast('Renamed.');
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Delete this calculation?"
          message={`“${deleting.name}” will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            const target = deleting;
            setDeleting(null);
            const { db, fsMod } = await getFirebase();
            await fsMod.deleteDoc(fsMod.doc(db, 'users', user.uid, 'calculations', target.id));
            applyLocal((docs || []).filter((d) => d.id !== target.id));
            toast('Deleted.');
          }}
        />
      )}
    </>
  );
}
