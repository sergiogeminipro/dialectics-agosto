import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';




const firebaseConfig = {
    apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || "AIzaSyDGgWMw6GcU0wZrCjZUL_G7B_TTyBW8zV0",
    authDomain: "dialectics-idiomas.firebaseapp.com",
    projectId: "dialectics-idiomas",
    storageBucket: "dialectics-idiomas.firebasestorage.app",
    messagingSenderId: "411243708564",
    appId: "1:411243708564:web:002b888d005b1bcc26f481"
};

console.log("Initializing Firebase with config:", firebaseConfig.projectId);

let app;
try {
    app = initializeApp(firebaseConfig);
    console.log("Firebase App initialized successfully");
} catch (e) {
    console.error("FAILED to initialize Firebase App:", e);
}

export const auth = getAuth(app);
export const db = getFirestore(app);

// App Check initialization - DISABLED TEMPORARILY TO FIX BLANK SCREEN
/*
if (typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const siteKey = (import.meta as any).env.VITE_RECAPTCHA_SITE_KEY || "6Ldnd30sAAAAAGuNcnIX2QlL18BUmyqq5BYp23ep";

    if (isLocalhost) {
        (window as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }

    if (siteKey && siteKey !== 'PLACEHOLDER_RECAPTCHA_SITE_KEY' && siteKey !== '') {
        try {
            console.log("Initializing App Check with siteKey:", siteKey);
            initializeAppCheck(app, {
                provider: new ReCaptchaV3Provider(siteKey),
                isTokenAutoRefreshEnabled: true
            });
            console.log("Firebase App Check initialized successfully.");
        } catch (error) {
            console.error("Firebase App Check failed to initialize:", error);
        }
    }
}
*/

export const googleProvider = new GoogleAuthProvider();

export default app;

