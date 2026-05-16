import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuração do Firebase - Encurtador de Links
// Cole suas credenciais do console do Firebase aqui
const firebaseConfig = {

  apiKey: "AIzaSyDNNMsfjUjMC2N6CYJiMKaeMLsj3ZJspyI",

  authDomain: "encurtador-links-3432b.firebaseapp.com",

  projectId: "encurtador-links-3432b",

  storageBucket: "encurtador-links-3432b.firebasestorage.app",

  messagingSenderId: "604599040344",

  appId: "1:604599040344:web:92ab844cf640bf29c4cd2d",

  measurementId: "G-L0KPPXFG0S"

};



// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
