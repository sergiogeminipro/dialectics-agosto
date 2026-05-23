
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

// Configuración de Firebase con fallbacks directos para asegurar el funcionamiento
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBaer3hgaAQ4hFDiDZxcjaglhU5chenBOs",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dialectics-idiomas-con-ia.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dialectics-idiomas-con-ia",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "dialectics-idiomas-con-ia.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "894686546665",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:894686546665:web:a649ef039b65b76d083e78",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-5QPYRL9ZKV"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Analytics de forma segura
isSupported().then((supported) => {
  if (supported && firebaseConfig.measurementId) {
    getAnalytics(app);
  }
}).catch(err => console.error("Firebase Analytics no soportado:", err));

export { app };
