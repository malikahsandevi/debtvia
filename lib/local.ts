// Local-first storage: as much data as possible lives on the device
// (localStorage), so Firebase is touched as rarely as possible.
// - Calculator inputs auto-save per calculator and restore on revisit.
// - Recently used calculators + recent searches for the home page.
// - Saved calculations are cached locally; Firestore is read at most
//   once per browser session, mutations update the cache in place.
// - An auth hint lets the header render signed-in state instantly and
//   lets us skip loading the Firebase SDK entirely for signed-out
//   visitors who never open login/save/saved/profile.
// Nothing here ever leaves the device except what the user explicitly
// saves to their account.

const PREFIX = 'debtvia-';

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* storage full/unavailable — site still works */ }
}

function remove(key: string): void {
  try { localStorage.removeItem(PREFIX + key); } catch { /* ignore */ }
}

/* ---------- Calculator inputs ---------- */

export interface LocalInputs {
  values: Record<string, string>;
  debts: unknown;
  savedAt: number;
}

export const loadLocalInputs = (slug: string): LocalInputs | null =>
  read<LocalInputs>(`inputs:${slug}`);

export const saveLocalInputs = (slug: string, values: Record<string, string>, debts: unknown): void =>
  write(`inputs:${slug}`, { values, debts, savedAt: Date.now() } satisfies LocalInputs);

/* ---------- Recently used calculators ---------- */

const MAX_RECENT = 4;

export const loadRecentCalculators = (): string[] => {
  const list = read<string[]>('recent-calculators');
  return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
};

export const recordRecentCalculator = (slug: string): void => {
  const next = [slug, ...loadRecentCalculators().filter((s) => s !== slug)].slice(0, MAX_RECENT);
  write('recent-calculators', next);
};

/* ---------- Recent searches ---------- */

const MAX_SEARCHES = 5;

export const loadRecentSearches = (): string[] => {
  const list = read<string[]>('recent-searches');
  return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
};

export const recordRecentSearch = (query: string): void => {
  const q = query.trim();
  if (q.length < 2) return;
  const next = [q, ...loadRecentSearches().filter((s) => s.toLowerCase() !== q.toLowerCase())]
    .slice(0, MAX_SEARCHES);
  write('recent-searches', next);
};

export const clearRecentSearches = (): void => remove('recent-searches');

/* ---------- Saved calculations cache ---------- */

export interface CachedSavedCalc {
  id: string;
  calculatorSlug: string;
  calculatorName: string;
  name: string;
  headline: string;
  headlineSub: string;
  url: string;
  debts: unknown;
  createdAtMs: number | null;
}

export const loadSavedCache = (uid: string): CachedSavedCalc[] | null => {
  const list = read<CachedSavedCalc[]>(`saved-cache:${uid}`);
  return Array.isArray(list) ? list : null;
};

export const saveSavedCache = (uid: string, list: CachedSavedCalc[]): void =>
  write(`saved-cache:${uid}`, list);

export const clearSavedCache = (uid: string): void => {
  remove(`saved-cache:${uid}`);
  try { sessionStorage.removeItem(`${PREFIX}saved-synced:${uid}`); } catch { /* ignore */ }
};

/** Firestore saved-list reads happen at most once per browser session. */
export const savedSyncedThisSession = (uid: string): boolean => {
  try { return sessionStorage.getItem(`${PREFIX}saved-synced:${uid}`) === '1'; }
  catch { return false; }
};

export const markSavedSynced = (uid: string): void => {
  try { sessionStorage.setItem(`${PREFIX}saved-synced:${uid}`, '1'); } catch { /* ignore */ }
};

/* ---------- Auth hint (instant header, lazy SDK) ---------- */

export interface AuthHint {
  uid: string;
  name: string;
  email: string;
  photo: string;
}

export const loadAuthHint = (): AuthHint | null => read<AuthHint>('auth-hint');
export const saveAuthHint = (hint: AuthHint): void => write('auth-hint', hint);
export const clearAuthHint = (): void => remove('auth-hint');

/* ---------- Clear local data ---------- */

/** Removes calculator data stored on this device: inputs, recents,
 *  searches and the saved-calculations cache. Account data in Firebase,
 *  language/theme preferences and the sign-in session are untouched. */
export function clearLocalData(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(PREFIX)) continue;
      if (k === `${PREFIX}theme` || k === `${PREFIX}lang` || k === `${PREFIX}auth-hint`) continue;
      keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    const sessionKeys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(`${PREFIX}saved-synced:`)) sessionKeys.push(k);
    }
    sessionKeys.forEach((k) => sessionStorage.removeItem(k));
  } catch { /* ignore */ }
}
