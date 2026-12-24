// ============================================================
// Debtvia Firebase configuration (project: debtvia)
// ------------------------------------------------------------
// Real web config pasted 2026-12-24 from the Firebase console.
// The Firebase web apiKey is a public identifier, not a secret.
// Real security comes from Firestore rules (firestore.rules) and the
// authorized-domains list in the Firebase console.
//
// Firebase Analytics is intentionally NOT initialized anywhere in
// this site (no getAnalytics call) — measurementId is kept in the
// config object only, exactly as issued by the console, so no extra
// tracking runs. Auth + Firestore SDKs load lazily in the browser.
// ============================================================

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBI6LH3yO_9_DRg1N0GXJSZhy44bln-rVg',
  authDomain: 'debtvia.firebaseapp.com',
  projectId: 'debtvia',
  storageBucket: 'debtvia.firebasestorage.app',
  messagingSenderId: '319136515336',
  appId: '1:319136515336:web:af8f232b96880ef88c58bd',
  measurementId: 'G-MFDDEK2XTE',
};

export const isFirebaseConfigured = () =>
  !Object.values(FIREBASE_CONFIG).some((v) => String(v).startsWith('YOUR_'));
