// MdjMiah Developer Hub — Firebase web config (public config, not a secret).
// Project: mdjMiah Dev (mdjmiahdev), created by MdjMiah 2026-12-30.
// Security boundary is Firestore Rules + Auth admin allowlist, not this file.
export const firebaseConfig = {
  apiKey: "AIzaSyBiCacbI5JcaLE8v4bUXsE0xLjG_d7XG5Y",
  authDomain: "mdjmiahdev.firebaseapp.com",
  projectId: "mdjmiahdev",
  storageBucket: "mdjmiahdev.firebasestorage.app",
  messagingSenderId: "367459540013",
  appId: "1:367459540013:web:c18bf025dcc1f0b0aa2ca4",
  measurementId: "G-9M9MCPP6YR"
};

export const FIREBASE_SDK_VERSION = "11.1.0";
export const sdkUrl = (name) =>
  `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-${name}.js`;
