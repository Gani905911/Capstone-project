import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBatr_fBu1BOmzy0ToXg2pCIz4Isb6q2GA",
  authDomain: "capstone-project-1cf43.firebaseapp.com",
  projectId: "capstone-project-1cf43",
  storageBucket: "capstone-project-1cf43.firebasestorage.app",
  messagingSenderId: "321509932677",
  appId: "1:321509932677:web:04c89ab08cac7d4752b3ec",
  measurementId: "G-JQDKBG9BWJ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
export const db = getFirestore(app);
export default app;
