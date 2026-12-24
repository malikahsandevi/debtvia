'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { QueryDocumentSnapshot } from 'firebase/firestore';
import { useAuth } from './AuthProvider';

interface SavedCalc {
  calculatorSlug: string;
  calculatorName: string;
  name: string;
  headline: string;
  headlineSub: string;
  url: string;
  debts: unknown;
  createdAt?: { toDate?: () => Date };
}

export default function SavedList() {
  const { user, configured, openAuth, toast, getFirebase } = useAuth();
  const [docs, setDocs] = useState<QueryDocumentSnapshot[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!configured || !user) return;
    try {
      const { db, fsMod } = await getFirebase();
      const q = fsMod.query(
        fsMod.collection(db, 'users', user.uid, 'calculations'),
        fsMod.orderBy('createdAt', 'desc'),
      );
      const snap = await fsMod.getDocs(q);
      setDocs(snap.docs);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [configured, user, getFirebase]);

  useEffect(() => { load(); }, [load]);

  if (!configured) {
    return (
      <div className="no-results" style={{ display: 'block' }}>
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
      <div className="no-results" style={{ display: 'block' }}>
        <h3>Log in to see your saved calculations</h3>
        <p>Your saved scenarios live in your account and are only visible to you.</p>
        <p style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={openAuth}>Log in</button>
        </p>
      </div>
    );
  }

  if (failed) {
    return <p className="small">Could not load saved calculations. Check your connection and refresh.</p>;
  }
  if (docs === null) {
    return <p className="small">Loading your saved calculations…</p>;
  }
  if (docs.length === 0) {
    return (
      <div className="no-results" style={{ display: 'block' }}>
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
      {docs.map((docSnap) => {
        const d = docSnap.data() as SavedCalc;
        const when = d.createdAt?.toDate
          ? d.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
          : '';
        return (
          <div className="saved-card" key={docSnap.id}>
            <div className="saved-main">
              <span className="tag">{d.calculatorName || 'Calculator'}</span>
              <h3>{d.name}</h3>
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
                Reopen
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={async () => {
                  const name = window.prompt('Rename calculation:', d.name || '');
                  if (!name?.trim()) return;
                  const { fsMod } = await getFirebase();
                  await fsMod.updateDoc(docSnap.ref, { name: name.trim() });
                  load();
                }}
              >
                Rename
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={async () => {
                  if (!window.confirm(`Delete “${d.name}”? This cannot be undone.`)) return;
                  const { fsMod } = await getFirebase();
                  await fsMod.deleteDoc(docSnap.ref);
                  toast('Deleted.');
                  load();
                }}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}
