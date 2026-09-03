import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAu5W4IAUx_sQ0IHwXhieOKfivehma23eE",
  authDomain: "bizconnect-120a7.firebaseapp.com",
  projectId: "bizconnect-120a7",
  storageBucket: "bizconnect-120a7.firebasestorage.app",
  messagingSenderId: "104854522385",
  appId: "1:104854522385:web:ef705ea2b499ac6adc7fb0",
  measurementId: "G-LJTRLF651K",
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
