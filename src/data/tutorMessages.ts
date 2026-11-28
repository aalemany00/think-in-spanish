import { addDoc, collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { TutorMessage } from '../types.ts'

function messagesCollection(uid: string) {
  return collection(db, 'users', uid, 'tutorMessages')
}

export function tutorMessagesQuery(uid: string) {
  return query(messagesCollection(uid), orderBy('createdAt', 'asc'))
}

export async function getTutorMessages(uid: string): Promise<TutorMessage[]> {
  const snap = await getDocs(tutorMessagesQuery(uid))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TutorMessage, 'id'>) }))
}

export async function addTutorMessage(uid: string, message: Omit<TutorMessage, 'id'>): Promise<string> {
  const ref = await addDoc(messagesCollection(uid), message)
  return ref.id
}
