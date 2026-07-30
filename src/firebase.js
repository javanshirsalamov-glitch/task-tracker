import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDj6IbgOrB2zkdZMP-sCEJm6U15KoLtuh4",
  authDomain: "task-tracker-323f1.firebaseapp.com",
  projectId: "task-tracker-323f1",
  storageBucket: "task-tracker-323f1.firebasestorage.app",
  messagingSenderId: "470553507598",
  appId: "1:470553507598:web:a222dcd975143e0dccc95f",
  measurementId: "G-Y9DP9EQ10C"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);