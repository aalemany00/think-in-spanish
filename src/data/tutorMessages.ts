import { addDoc, collection, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { TutorMessage } from '../types.ts'

function messagesCollection(uid: string) {
  return collection(db, 'users', uid, 'tutorMessages')
}

export function tutorMessagesQuery(uid: string) {
  return query(messagesCollection(uid), orderBy('createdAt', 'asc'))
}

export async function addTutorMessage(uid: string, message: Omit<TutorMessage, 'id'>): Promise<string> {
  const ref = await addDoc(messagesCollection(uid), message)
  return ref.id
}
