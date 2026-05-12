import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAwjESGKuohkNfTNj2eUh3UKg_fv-Yg3I0",
  authDomain: "reactbroadcast.firebaseapp.com",
  projectId: "reactbroadcast",
  storageBucket: "reactbroadcast.firebasestorage.app",
  messagingSenderId: "560667002209",
  appId: "1:560667002209:web:7b1f407f19c4e5f728b120"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
