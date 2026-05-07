import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth"; // <-- ESSENTIAL: Added Firebase Auth

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDNp0E8GNeQEYG04rZ90kqz0S_pNFYnKzU",
  authDomain: "tamilcrackers-e70b3.firebaseapp.com",
  projectId: "tamilcrackers-e70b3",
  storageBucket: "tamilcrackers-e70b3.firebasestorage.app",
  messagingSenderId: "189114298488",
  appId: "1:189114298488:web:f61f3befe22260e2d3bd8d",
  measurementId: "G-MZ1P1EVJNS"
};


// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app); // <-- Exported Auth instance
const analytics = getAnalytics(app);
