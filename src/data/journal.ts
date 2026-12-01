import { addDoc, collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { JournalEntry, JournalEntryKind } from '../types.ts'

function journalCollection(uid: string) {
  return collection(db, 'users', uid, 'journalEntries')
}

export async function addJournalEntry(
  uid: string,
  kind: JournalEntryKind,
  title: string,
  body: string,
  now: Date = new Date(),
): Promise<string> {
  const entry: Omit<JournalEntry, 'id'> = { kind, title, body, createdAt: now.toISOString() }
  const ref = await addDoc(journalCollection(uid), entry)
  return ref.id
}

export async function getJournalEntries(uid: string): Promise<JournalEntry[]> {
  const q = query(journalCollection(uid), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JournalEntry, 'id'>) }))
}
