// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBgki4HxjWCV3j6FIoHqncxtLiRvuBGNko",
  authDomain: "papabeast-official.firebaseapp.com",
  projectId: "papabeast-official",
  storageBucket: "papabeast-official.firebasestorage.app",
  messagingSenderId: "690711876727",
  appId: "1:690711876727:web:8f959e1d7b550664ad6272",
  measurementId: "G-S7ED5934T9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app); // tambahkan ini
