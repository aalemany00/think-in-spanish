import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit as qLimit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { SrsCard } from '../types.ts'

function cardsCollection(uid: string) {
  return collection(db, 'users', uid, 'srsCards')
}

export async function addCard(uid: string, card: Omit<SrsCard, 'id'>): Promise<string> {
  const ref = await addDoc(cardsCollection(uid), card)
  return ref.id
}

export async function getDueCards(uid: string, now: Date = new Date(), max = 20): Promise<SrsCard[]> {
  const dueQuery = query(
    cardsCollection(uid),
    where('dueAt', '<=', now.toISOString()),
    orderBy('dueAt', 'asc'),
    qLimit(max),
  )
  const snap = await getDocs(dueQuery)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SrsCard, 'id'>) }))
}

export async function updateCardSchedule(
  uid: string,
  cardId: string,
  patch: Partial<SrsCard>,
): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'srsCards', cardId), patch)
}
