import { collection, deleteDoc, doc, getDocs, orderBy, query, setDoc } from 'firebase/firestore'
import { deleteObject, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from '../firebase.ts'
import type { BookAssessment, BookKind, MyBook } from '../types.ts'

function myBooksCollection(uid: string) {
  return collection(db, 'users', uid, 'myBooks')
}

/** Uploads the file itself, then records its metadata — never the book's text, just title/author/path. The Firestore doc id doubles as the Storage filename prefix (`users/{uid}/library/my-books/{id}-{filename}`), the same per-uid prefix storage.rules already grants read/write under, so no rules change was needed for this feature. */
export async function addMyBook(
  uid: string,
  title: string,
  author: string | undefined,
  kind: BookKind,
  file: File,
  now: Date = new Date(),
): Promise<string> {
  const docRef = doc(myBooksCollection(uid))
  const storagePath = `my-books/${docRef.id}-${file.name}`
  await uploadBytes(ref(storage, `users/${uid}/library/${storagePath}`), file)
  const book: Omit<MyBook, 'id'> = { title, author, storagePath, uploadedAt: now.toISOString(), kind, assessmentStatus: 'not_started' }
  await setDoc(docRef, book)
  return docRef.id
}

/** Marks a book as mid-analysis — set before calling the analyzeBook Cloud Function so a reload shows "analyzing" instead of silently resetting to "not started". */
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
  await deleteObject(ref(storage, `users/${uid}/library/${book.storagePath}`))
  await deleteDoc(doc(db, 'users', uid, 'myBooks', book.id))
}
