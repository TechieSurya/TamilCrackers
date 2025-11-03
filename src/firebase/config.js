// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDb1_F4cv4Lep_r095bGooZsxJaYgUzm-s",
  authDomain: "veeran-thunai.firebaseapp.com",
  projectId: "veeran-thunai",
  storageBucket: "veeran-thunai.firebasestorage.app",
  messagingSenderId: "925007005365",
  appId: "1:925007005365:web:3d552c9fbbb2ba681660fc",
  measurementId: "G-C6DWVJ3E48"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
const analytics = getAnalytics(app);