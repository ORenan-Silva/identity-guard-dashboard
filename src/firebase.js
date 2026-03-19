import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // Adicione esta linha

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: "identity-guard-pro",
  storageBucket: "identity-guard-pro.firebasestorage.app",
  messagingSenderId: "398588428148",
  appId: "1:398588428148:web:d348b1bb30ad3e2a343621",
  measurementId: "G-17TYBJ1WMN"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); // Exporte o auth