import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { db } from './config'
import {
  Founder,
  defaultPipeline,
  defaultOnboarding,
  defaultProgramme,
  defaultAlumni,
} from '@/types/founder'

const COLLECTION = 'founders'

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getFounders(): Promise<Founder[]> {
  if (!db) return []
  try {
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Founder))
  } catch (err) {
    console.error('[founders] getFounders error:', err)
    return []
  }
}

export async function getFounder(id: string): Promise<Founder | null> {
  if (!db) return null
  try {
    const ref = doc(db, COLLECTION, id)
    const snap = await getDoc(ref)
    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() } as Founder
  } catch (err) {
    console.error('[founders] getFounder error:', err)
    return null
  }
}

// ─── Write ────────────────────────────────────────────────────────────────────

export interface CreateFounderInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  cohort: string
  applicationReceived?: string | null
  applicationSource?: 'social' | 'partner_referral' | 'other' | null
  businessIdeaSummary?: string
}

export async function createFounder(input: CreateFounderInput): Promise<string> {
  if (!db) throw new Error('Firestore not initialised')
  const now = new Date().toISOString()
  const data: Omit<Founder, 'id'> = {
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    cohort: input.cohort,
    stage: 'pipeline',
    createdAt: now,
    updatedAt: now,
    pipeline: {
      ...defaultPipeline,
      applicationReceived: input.applicationReceived ?? null,
      applicationSource: input.applicationSource ?? null,
      businessIdeaSummary: input.businessIdeaSummary ?? '',
    },
    onboarding: { ...defaultOnboarding },
    programme: {
      ...defaultProgramme,
      modules: defaultProgramme.modules.map((m) => ({ ...m })),
      mentorshipSessions: defaultProgramme.mentorshipSessions.map((s) => ({ ...s })),
      grantInstalments: defaultProgramme.grantInstalments.map((g) => ({ ...g })),
    },
    alumni: { ...defaultAlumni },
  }
  const ref = await addDoc(collection(db, COLLECTION), data)
  return ref.id
}

export async function updateFounder(
  id: string,
  data: Partial<Omit<Founder, 'id' | 'createdAt'>>
): Promise<void> {
  if (!db) throw new Error('Firestore not initialised')
  const ref = doc(db, COLLECTION, id)
  await updateDoc(ref, { ...data, updatedAt: new Date().toISOString() })
}

export async function deleteFounder(id: string): Promise<void> {
  if (!db) throw new Error('Firestore not initialised')
  await deleteDoc(doc(db, COLLECTION, id))
}
