import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { TopicReadingRec } from '../types.ts'

function recRef(uid: string, topicId: string) {
  return doc(db, 'users', uid, 'topicReadingRecs', topicId)
}

/** One doc per roadmap topic — see TopicReadingRec's `basis` for how a caller decides whether a cached one is still good enough to show without recomputing. */
export async function getTopicReadingRec(uid: string, topicId: string): Promise<TopicReadingRec | null> {
  const snap = await getDoc(recRef(uid, topicId))
  return snap.exists() ? (snap.data() as TopicReadingRec) : null
}

export async function saveTopicReadingRec(uid: string, topicId: string, rec: TopicReadingRec): Promise<void> {
  await setDoc(recRef(uid, topicId), rec)
}
