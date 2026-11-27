import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { UserProfile } from '../types.ts'

function profileRef(uid: string) {
  return doc(db, 'users', uid)
}

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(profileRef(uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function createProfile(profile: UserProfile): Promise<void> {
  await setDoc(profileRef(profile.uid), profile)
}

export async function saveProfile(uid: string, patch: Partial<UserProfile>): Promise<void> {
  await updateDoc(profileRef(uid), { ...patch, updatedAt: new Date().toISOString() })
}
