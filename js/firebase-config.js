'use strict';

// Paste your Firebase Web App config here from Firebase Console -> Project Settings -> Your Apps
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDWXzilQyQ4dfFCz2tGz07hl9JUCkTriUw",
  authDomain: "pixel-seas.firebaseapp.com",
  databaseURL: "https://pixel-seas-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pixel-seas",
  storageBucket: "pixel-seas.firebasestorage.app",
  messagingSenderId: "381529969733",
  appId: "1:381529969733:web:5ab4be8423042a5cc83f2c"
};

window.isFirebaseConfigured = function () {
  return !!(
    window.FIREBASE_CONFIG &&
    window.FIREBASE_CONFIG.apiKey &&
    !window.FIREBASE_CONFIG.apiKey.startsWith('YOUR_')
  );
};
