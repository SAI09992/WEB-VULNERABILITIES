// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC4UPguEFe9ddT0QXMdamxj7M75fbQNcO8",
  authDomain: "threatlens-a02d1.firebaseapp.com",
  projectId: "threatlens-a02d1",
  storageBucket: "threatlens-a02d1.firebasestorage.app",
  messagingSenderId: "1070907468898",
  appId: "1:1070907468898:web:d4f649615c20945668f53b",
  measurementId: "G-T06KZD9TMN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Analytics (only in browser)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
