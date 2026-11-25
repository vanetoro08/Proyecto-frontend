import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuración del proyecto de Vaquita viajera en Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDzuQO-9zNgfiQEF-Pn3zKmVmuQXRAdJi0",
  authDomain: "vaquita-viajera.firebaseapp.com",
  projectId: "vaquita-viajera",
  storageBucket: "vaquita-viajera.firebasestorage.app",
  messagingSenderId: "1062924224714",
  appId: "1:1062924224714:web:dad816df7f4b17336d8c33",
  measurementId: "G-F9W93B29GG"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);