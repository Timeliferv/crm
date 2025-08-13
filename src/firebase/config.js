import { initializeApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBF2lPn4q4TMEYZ6QAHT9VeqwMkSHNvzGs",
  authDomain: "servicecentercrm-5d5eb.firebaseapp.com",
  projectId: "servicecentercrm-5d5eb",
  storageBucket: "servicecentercrm-5d5eb.firebasestorage.app",
  messagingSenderId: "247722707064",
  appId: "1:247722707064:web:3d606300657d03283c058d",
  measurementId: "G-DEK6GF7RTP"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- НОВЕ: Вмикаємо офлайн-режим ---
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn("Firestore: Multiple tabs open, persistence can only be enabled in one tab at a time.");
    } else if (err.code === 'unimplemented') {
      console.warn("Firestore: The current browser does not support all of the features required to enable persistence.");
    }
  });

const appId = 'default-app-id';
const WORKSPACE_ID = 'main_workspace'; 

export { db, auth, appId, WORKSPACE_ID, firebaseConfig };
