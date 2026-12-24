// Debtvia accounts: Firebase Auth (Google + email/password) and Firestore
// saved calculations. Optional — calculators work fully without login.
// With placeholder config this file only wires a "coming soon" modal and
// never loads the Firebase SDK, so there are no console errors.
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebase-config.js';

const $ = (s, el = document) => el.querySelector(s);
const configured = isFirebaseConfigured();

/* ---------------- Modal ---------------- */
const modal = document.createElement('div');
modal.className = 'auth-overlay';
modal.hidden = true;
modal.innerHTML = `
  <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <button class="auth-close" aria-label="Close">✕</button>
    <div id="auth-body"></div>
  </div>`;
document.body.appendChild(modal);
const authBody = $('#auth-body', modal);

function openModal(html) {
  authBody.innerHTML = html;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.auth-close', modal).onclick = closeModal;
}
function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
}
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

const toast = (msg) => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 20);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 3400);
};

function comingSoon() {
  openModal(`
    <div class="auth-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
    <h2 id="auth-title">Accounts coming soon</h2>
    <p class="auth-sub">Saving calculations to your own account is on the way. Every calculator is fully free to use right now — no account needed. Use “Copy share link” to keep any calculation.</p>
    <button class="btn" style="width:100%;justify-content:center" onclick="document.querySelector('.auth-close').click()">Keep calculating</button>`);
}

/* ---------------- Firebase (only when configured) ---------------- */
let auth = null, db = null, fb = null, currentUser = null;

async function loadFirebase() {
  if (fb) return fb;
  const V = '10.12.2';
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = appMod.initializeApp(FIREBASE_CONFIG);
  auth = authMod.getAuth(app);
  db = fsMod.getFirestore(app);
  fb = { ...authMod, ...fsMod };
  fb.onAuthStateChanged(auth, (user) => {
    currentUser = user;
    renderAuthButton();
    if ($('#saved-list')) renderSavedPage();
  });
  return fb;
}

const ERRORS = {
  'auth/invalid-email': 'That email address does not look valid.',
  'auth/user-not-found': 'No account exists with that email. Try signing up instead.',
  'auth/wrong-password': 'Incorrect password. Try again or reset it below.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account with that email already exists. Sign in instead.',
  'auth/weak-password': 'Password is too weak — use at least 6 characters.',
  'auth/popup-closed-by-user': 'The Google sign-in window was closed before finishing.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
};
const humanError = (e) => ERRORS[e?.code] || 'Something went wrong. Please try again.';

function authForm(mode = 'signin') {
  openModal(`
    <h2 id="auth-title">${mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
    <p class="auth-sub">Save calculations and reopen them anytime. Calculators stay free without an account.</p>
    <button class="btn btn-ghost auth-google" type="button">
      <svg width="19" height="19" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>
      Continue with Google
    </button>
    <div class="auth-divider"><span>or with email</span></div>
    <form id="auth-form" novalidate>
      <label class="auth-label">Email
        <input type="email" id="auth-email" autocomplete="email" required placeholder="you@example.com">
      </label>
      <label class="auth-label">Password
        <span class="auth-pass">
          <input type="password" id="auth-password" autocomplete="${mode === 'signin' ? 'current-password' : 'new-password'}" required placeholder="••••••••">
          <button type="button" class="auth-eye" aria-label="Show password">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </span>
      </label>
      <div class="auth-error" id="auth-error" role="alert"></div>
      <button class="btn" type="submit" style="width:100%;justify-content:center">${mode === 'signin' ? 'Sign in' : 'Create account'}</button>
    </form>
    ${mode === 'signin' ? '<button class="auth-link" id="auth-reset" type="button">Forgot password?</button>' : ''}
    <p class="auth-switch">${mode === 'signin'
      ? 'New to Debtvia? <button class="auth-link" id="auth-toggle" type="button">Create an account</button>'
      : 'Already have an account? <button class="auth-link" id="auth-toggle" type="button">Sign in</button>'}</p>`);

  const err = (msg) => { $('#auth-error').textContent = msg; };
  $('.auth-eye').onclick = () => {
    const input = $('#auth-password');
    input.type = input.type === 'password' ? 'text' : 'password';
  };
  $('#auth-toggle').onclick = () => authForm(mode === 'signin' ? 'signup' : 'signin');
  $('.auth-google').onclick = async () => {
    try {
      await loadFirebase();
      await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
      closeModal();
      toast('Signed in. Your calculations can now be saved.');
    } catch (e) { err(humanError(e)); }
  };
  $('#auth-form').onsubmit = async (e) => {
    e.preventDefault();
    const email = $('#auth-email').value.trim();
    const password = $('#auth-password').value;
    if (!email || !password) return err('Enter your email and password.');
    try {
      await loadFirebase();
      if (mode === 'signin') await fb.signInWithEmailAndPassword(auth, email, password);
      else await fb.createUserWithEmailAndPassword(auth, email, password);
      closeModal();
      toast(mode === 'signin' ? 'Welcome back!' : 'Account created. Happy calculating!');
    } catch (ex) { err(humanError(ex)); }
  };
  const reset = $('#auth-reset');
  if (reset) reset.onclick = async () => {
    const email = $('#auth-email').value.trim();
    if (!email) return err('Enter your email above first, then tap “Forgot password?”.');
    try {
      await loadFirebase();
      await fb.sendPasswordResetEmail(auth, email);
      err('');
      toast('Password reset email sent. Check your inbox.');
    } catch (ex) { err(humanError(ex)); }
  };
}

/* ---------------- Header button ---------------- */
function renderAuthButton() {
  const btn = $('#auth-btn');
  if (!btn) return;
  if (currentUser) {
    const label = currentUser.displayName?.split(' ')[0] || currentUser.email?.split('@')[0] || 'Account';
    btn.textContent = label;
    btn.title = currentUser.email || '';
  } else {
    btn.textContent = 'Log in';
    btn.title = '';
  }
}

const authBtn = $('#auth-btn');
if (authBtn) {
  authBtn.addEventListener('click', () => {
    if (!configured) return comingSoon();
    if (currentUser) {
      openModal(`
        <h2 id="auth-title">Your account</h2>
        <p class="auth-sub">Signed in as <strong>${currentUser.email || ''}</strong></p>
        <a class="btn" style="width:100%;justify-content:center;margin-bottom:11px" href="/saved/">My saved calculations</a>
        <button class="btn btn-ghost" id="auth-signout" style="width:100%;justify-content:center">Sign out</button>`);
      $('#auth-signout').onclick = async () => {
        await loadFirebase();
        await fb.signOut(auth);
        closeModal();
        toast('Signed out.');
      };
    } else authForm('signin');
  });
  if (configured) loadFirebase().catch(() => { /* stay silent; login click will retry */ });
}

/* ---------------- Save calculation ---------------- */
const saveBtn = $('#save-calc');
if (saveBtn) {
  saveBtn.addEventListener('click', async () => {
    if (!configured) return comingSoon();
    if (!currentUser) { authForm('signin'); toast('Log in to save this calculation.'); return; }
    const cur = window.__debtviaCurrent;
    if (!cur) return toast('Run a calculation first.');
    const name = prompt('Name this calculation:', `${cur.calculatorName} — ${cur.headline}`);
    if (name === null) return;
    try {
      await loadFirebase();
      await fb.addDoc(fb.collection(db, 'users', currentUser.uid, 'calculations'), {
        calculatorSlug: cur.slug,
        calculatorName: cur.calculatorName,
        name: name.trim() || cur.calculatorName,
        inputs: cur.inputs,
        debts: cur.debts || null,
        headline: cur.headline,
        headlineSub: cur.headlineSub,
        url: cur.url,
        createdAt: fb.serverTimestamp(),
      });
      toast('Calculation saved to your account.');
    } catch { toast('Could not save. Check your connection and try again.'); }
  });
}

/* ---------------- Saved calculations page ---------------- */
async function renderSavedPage() {
  const list = $('#saved-list');
  if (!list) return;
  if (!configured) {
    list.innerHTML = `<div class="no-results" style="display:block"><h3>Accounts coming soon</h3>
      <p>Saving calculations needs an account, and accounts are not switched on yet. All calculators remain free to use.</p>
      <p style="margin-top:14px"><a class="btn" href="/#calculators">Browse calculators</a></p></div>`;
    return;
  }
  if (!currentUser) {
    list.innerHTML = `<div class="no-results" style="display:block"><h3>Log in to see your saved calculations</h3>
      <p>Your saved scenarios live in your account and are only visible to you.</p>
      <p style="margin-top:14px"><button class="btn" id="saved-login">Log in</button></p></div>`;
    $('#saved-login').onclick = () => authForm('signin');
    return;
  }
  list.innerHTML = '<p class="small">Loading your saved calculations…</p>';
  try {
    await loadFirebase();
    const q = fb.query(
      fb.collection(db, 'users', currentUser.uid, 'calculations'),
      fb.orderBy('createdAt', 'desc'),
    );
    const snap = await fb.getDocs(q);
    if (snap.empty) {
      list.innerHTML = `<div class="no-results" style="display:block"><h3>Nothing saved yet</h3>
        <p>Open any calculator, set your numbers, and tap “Save calculation”.</p>
        <p style="margin-top:14px"><a class="btn" href="/#calculators">Browse calculators</a></p></div>`;
      return;
    }
    list.innerHTML = '';
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const when = d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
      const card = document.createElement('div');
      card.className = 'saved-card';
      card.innerHTML = `
        <div class="saved-main">
          <span class="tag">${d.calculatorName || 'Calculator'}</span>
          <h3>${(d.name || '').replace(/</g, '&lt;')}</h3>
          <p class="saved-headline">${(d.headline || '').replace(/</g, '&lt;')}</p>
          <p class="small">${(d.headlineSub || '').replace(/</g, '&lt;')}${when ? ` · Saved ${when}` : ''}</p>
        </div>
        <div class="saved-actions">
          <button class="btn btn-sm" data-act="open">Reopen</button>
          <button class="btn btn-sm btn-ghost" data-act="rename">Rename</button>
          <button class="btn btn-sm btn-ghost" data-act="delete">Delete</button>
        </div>`;
      card.querySelector('[data-act="open"]').onclick = () => {
        if (d.debts) localStorage.setItem('debtvia-restore-debts', JSON.stringify(d.debts));
        location.href = d.url || `/calculators/${d.calculatorSlug}/`;
      };
      card.querySelector('[data-act="rename"]').onclick = async () => {
        const name = prompt('Rename calculation:', d.name || '');
        if (!name?.trim()) return;
        await fb.updateDoc(docSnap.ref, { name: name.trim() });
        renderSavedPage();
      };
      card.querySelector('[data-act="delete"]').onclick = async () => {
        if (!confirm(`Delete “${d.name}”? This cannot be undone.`)) return;
        await fb.deleteDoc(docSnap.ref);
        toast('Deleted.');
        renderSavedPage();
      };
      list.appendChild(card);
    });
  } catch {
    list.innerHTML = '<p class="small">Could not load saved calculations. Check your connection and refresh.</p>';
  }
}
if ($('#saved-list')) {
  if (configured) loadFirebase().then(renderSavedPage).catch(renderSavedPage);
  else renderSavedPage();
}
