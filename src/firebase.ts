import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyCnIP8STzw9VEQEQJclUp2eb4TPdFuSn3k",
  authDomain: "aidconnect-353cb.firebaseapp.com",
  projectId: "aidconnect-353cb",
  storageBucket: "aidconnect-353cb.firebasestorage.app",
  messagingSenderId: "1041199323284",
  appId: "1:1041199323284:web:5ece41673ec16195a2bc81",
};

const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export { firebaseApp };

