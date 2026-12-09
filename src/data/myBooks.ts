import { collection, deleteDoc, doc, getDocs, orderBy, query, setDoc } from 'firebase/firestore'
import { db } from '../firebase.ts'
import { deleteLocalFile, putLocalFile } from './localFiles.ts'
import type { BookAssessment, BookKind, MyBook } from '../types.ts'

function myBooksCollection(uid: string) {
  return collection(db, 'users', uid, 'myBooks')
}

/** Stores the file itself locally (IndexedDB — see localFiles.ts/CLAUDE.md "Card-free deployment"), then records its metadata in Firestore — never the book's text, just title/author/the key to find the file again on this device. */
export async function addMyBook(
  uid: string,
  title: string,
  author: string | undefined,
  kind: BookKind,
  file: File,
  now: Date = new Date(),
): Promise<string> {
  const docRef = doc(myBooksCollection(uid))
  const localFileKey = `myBooks/${uid}/${docRef.id}`
  await putLocalFile(localFileKey, file)
  const book: Omit<MyBook, 'id'> = { title, author, localFileKey, uploadedAt: now.toISOString(), kind, assessmentStatus: 'not_started' }
  await setDoc(docRef, book)
  return docRef.id
}

/** Marks a book as mid-analysis — set before calling the analyzeBook Worker endpoint so a reload shows "analyzing" instead of silently resetting to "not started". */
export async function markBookAnalyzing(uid: string, bookId: string): Promise<void> {
  await setDoc(doc(myBooksCollection(uid), bookId), { assessmentStatus: 'analyzing' }, { merge: true })
}

export async function saveBookAssessment(uid: string, bookId: string, assessment: BookAssessment): Promise<void> {
  await setDoc(doc(myBooksCollection(uid), bookId), { assessmentStatus: 'ready', assessment }, { merge: true })
}

export async function saveBookAssessmentFailure(uid: string, bookId: string, error: string): Promise<void> {
  await setDoc(doc(myBooksCollection(uid), bookId), { assessmentStatus: 'failed', assessmentError: error }, { merge: true })
}

export async function getMyBooks(uid: string): Promise<MyBook[]> {
  const q = query(myBooksCollection(uid), orderBy('uploadedAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MyBook, 'id'>) }))
}

export async function deleteMyBook(uid: string, book: MyBook): Promise<void> {
  await deleteLocalFile(book.localFileKey)
  await deleteDoc(doc(db, 'users', uid, 'myBooks', book.id))
}
