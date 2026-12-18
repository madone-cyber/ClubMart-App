import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA1kqDQkedpyJKNGecUuuPjMtr3pvAY-KI",
  authDomain: "clubmart-28927.firebaseapp.com",
  projectId: "clubmart-28927",
  storageBucket: "clubmart-28927.firebasestorage.app",
  messagingSenderId: "500720851682",
  appId: "1:500720851682:web:fc3be2cfe8b5f3b26edcbb"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;