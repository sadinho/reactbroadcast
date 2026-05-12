import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { buildFirebaseConfig } from './config/firebaseConfig'

const firebaseConfig = buildFirebaseConfig(import.meta.env)

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
