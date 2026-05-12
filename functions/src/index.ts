import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()
const db = admin.firestore()

export const processScheduledMessages = functions.pubsub.schedule('every 1 minutes').onRun(async () => {
  const now = admin.firestore.Timestamp.now()
  const q = db.collection('messages').where('status', '==', 'scheduled').where('scheduledAt', '<=', now)
  const snap = await q.get()
  const batch = db.batch()
  snap.forEach((doc) => {
    batch.update(doc.ref, { status: 'sent', sentAt: admin.firestore.Timestamp.now() })
  })
  if (!snap.empty) await batch.commit()
  return null
})
