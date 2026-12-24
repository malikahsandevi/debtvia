// ============================================================
// Debtvia Firebase configuration — PASTE YOUR REAL VALUES HERE
// ------------------------------------------------------------
// 1. Go to https://console.firebase.google.com and create a project.
// 2. Add a Web app (</> icon) and copy the firebaseConfig object.
// 3. Replace every YOUR_... value below with the copied values.
// Full step-by-step instructions are in README.md.
//
// Note: the Firebase web apiKey is a public identifier, not a secret.
// Real security comes from Firestore rules (firestore.rules) and the
// authorized-domains list in the Firebase console.
// Until real values are pasted, the site runs normally and the login
// button shows a clean "accounts coming soon" message.
// ============================================================

export const FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

export const isFirebaseConfigured = () =>
  !Object.values(FIREBASE_CONFIG).some((v) => String(v).startsWith('YOUR_'));
