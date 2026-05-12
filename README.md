# React Broadcast (Vite + TS)

Minimal scaffold for the Broadcast SAAS project.

Features implemented in scaffold:
- Vite + React + TypeScript web app in `web/`
- Tailwind + Material UI setup (config only)
- Firebase Auth usage (email/password) in `web/src/components/Auth.tsx`
- Firestore real-time listeners for `connections`, `contacts`, `messages`
- Cloud Function `processScheduledMessages` that flips `scheduled` -> `sent` when due
- Collections are top-level and include `clientId` to isolate customers (no subcollections)
- Jest tests for message filtering utilities live in `web/src/utils/messageFilters.test.ts`

Quick start (local):

1. Install dependencies for web and functions:

```powershell
cd "c:/Users/SADE_DESKTOP/OneDrive/Área de Trabalho/reactbroadcast/web"
npm install
cd "c:/Users/SADE_DESKTOP/OneDrive/Área de Trabalho/reactbroadcast/functions"
npm install
```

2. Set Firebase config using environment variables in `web/.env` based on `web/.env.example` and set your project id in `.firebaserc`.

Required environment variables:

```powershell
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

3. Build web and deploy to Firebase Hosting + Functions:

```powershell
# build web
cd "c:/Users/SADE_DESKTOP/OneDrive/Área de Trabalho/reactbroadcast/web"
npm run build
# deploy (make sure firebase CLI logged in and project set)
cd "c:/Users/SADE_DESKTOP/OneDrive/Área de Trabalho/reactbroadcast"
firebase deploy --only hosting,functions
```

Run tests (Jest):

```powershell
cd "c:/Users/SADE_DESKTOP/OneDrive/Área de Trabalho/reactbroadcast"
npm install
npm --workspace web test
```

Notes & constraints:
- SAAS isolation: each document must include `clientId` (this scaffold writes `clientId: userUid`)
- Real-time listeners use Firestore `onSnapshot` in the web app
- Do not use subcollections; collections used: `connections`, `contacts`, `messages`

Next steps I can do for you:
- Wire environment variables for Firebase config
- Add validation, better UI, contact selection UI
- Setup tests and CI
- Deploy to your Firebase project and provide the hosted URL

If you want, I can now install dependencies and run the dev server (I'll need permission to run terminal commands).