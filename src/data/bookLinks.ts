import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { BookLink } from '../types.ts'

function bookLinksCollection(uid: string) {
  return collection(db, 'users', uid, 'bookLinks')
}

/** Doc id is the topicId itself — at most one book link per roadmap topic, so there's nothing to list-then-filter. */
export async function setBookLink(uid: string, topicId: string, bookId: string, page: number): Promise<void> {
  const link: BookLink = { topicId, bookId, page }
  await setDoc(doc(bookLinksCollection(uid), topicId), link)
}

export async function deleteBookLink(uid: string, topicId: string): Promise<void> {
  await deleteDoc(doc(bookLinksCollection(uid), topicId))
}

export async function getBookLinks(uid: string): Promise<Record<string, BookLink>> {
  const snap = await getDocs(bookLinksCollection(uid))
  const links: Record<string, BookLink> = {}
  for (const d of snap.docs) links[d.id] = d.data() as BookLink
  return links
}
