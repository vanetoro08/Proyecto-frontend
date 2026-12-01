import { initializeApp } from 'firebase/app';
import { browserPopupRedirectResolver, browserSessionPersistence, initializeAuth } from 'firebase/auth';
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
// browserSessionPersistence: la sesión se guarda solo mientras la pestaña esté abierta.
// Al cerrar el navegador hay que volver a iniciar sesión.
// popupRedirectResolver es necesario para que siga funcionando el botón de Google.
export const auth = initializeAuth(app, {
  persistence: browserSessionPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});
export const db = getFirestore(app);
