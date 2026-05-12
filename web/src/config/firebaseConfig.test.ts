import { buildFirebaseConfig } from './firebaseConfig'

describe('buildFirebaseConfig', () => {
  it('builds a firebase config from env vars', () => {
    expect(
      buildFirebaseConfig({
        VITE_FIREBASE_API_KEY: 'api-key',
        VITE_FIREBASE_AUTH_DOMAIN: 'project.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'project-id',
        VITE_FIREBASE_STORAGE_BUCKET: 'project.appspot.com',
        VITE_FIREBASE_MESSAGING_SENDER_ID: '123456',
        VITE_FIREBASE_APP_ID: '1:123456:web:abc',
      })
    ).toEqual({
      apiKey: 'api-key',
      authDomain: 'project.firebaseapp.com',
      projectId: 'project-id',
      storageBucket: 'project.appspot.com',
      messagingSenderId: '123456',
      appId: '1:123456:web:abc',
    })
  })

  it('throws when any required env var is missing', () => {
    expect(() =>
      buildFirebaseConfig({
        VITE_FIREBASE_API_KEY: 'api-key',
        VITE_FIREBASE_AUTH_DOMAIN: 'project.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'project-id',
        VITE_FIREBASE_STORAGE_BUCKET: 'project.appspot.com',
        VITE_FIREBASE_MESSAGING_SENDER_ID: '123456',
      })
    ).toThrow('Missing Firebase env vars: VITE_FIREBASE_APP_ID')
  })
})