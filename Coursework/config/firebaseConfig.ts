import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCiUnmqKrkVFhPbeK4YG0Jjl1FaIuBQiO0",
  authDomain: "findeducation-6c082.firebaseapp.com",
  databaseURL: "https://findeducation-6c082-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "findeducation-6c082",
  storageBucket: "findeducation-6c082.firebasestorage.app",
  messagingSenderId: "1024919506183",
  appId: "1:1024919506183:web:a74c364d009af0e7a7c9a2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const storage = getStorage(app);
export default app;