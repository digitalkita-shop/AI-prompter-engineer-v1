// src/utils/firebase.ts

// Import fungsi yang kita butuhkan dari Firebase SDK
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Ini adalah kunci rahasia dari proyek Firebase kamu
const firebaseConfig = {
  apiKey: "AIzaSyDP1wLWLcYsHEAYZWDOJVN42HVIjAX8W3Q",
  authDomain: "gen-lang-client-0405367910.firebaseapp.com",
  projectId: "gen-lang-client-0405367910",
  storageBucket: "gen-lang-client-0405367910.appspot.com",
  messagingSenderId: "556526195905",
  appId: "1:556526195905:web:5bb952c52b3adffb08b040",
  measurementId: "G-NRVR5C1PN9"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Siapkan dan ekspor layanan yang akan kita pakai di seluruh aplikasi
export const auth = getAuth(app); // Untuk urusan login, daftar, dll.
export const db = getFirestore(app); // Untuk database (menyimpan sisa kredit)
