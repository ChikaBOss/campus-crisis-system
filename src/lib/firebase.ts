// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // ✅ ADD THIS IMPORT

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDpOURO97pK77L5p0nLODSsRbmbOSllR4E",
  authDomain: "campus-crisis-system.firebaseapp.com",
  projectId: "campus-crisis-system",
  storageBucket: "campus-crisis-system.appspot.com", // ✅ FIXED HERE
  messagingSenderId: "109326324517",
  appId: "1:109326324517:web:08f8e8e627848a60ce40cc",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export Firestore and Auth for use elsewhere
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app); // ✅ ADD THIS EXPORT

export default app;