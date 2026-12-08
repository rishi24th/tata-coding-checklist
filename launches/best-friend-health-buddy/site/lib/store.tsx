'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { BandSystem, Region } from '@/lib/health'

export const STORAGE_KEY = 'best-friend-health-buddy:v1'

export type MoodId = 'great' | 'good' | 'okay' | 'low' | 'rough'
export type Slot = 'morning' | 'midday' | 'evening' | 'bedtime'
export const SLOTS: { id: Slot; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'midday', label: 'Midday' },
  { id: 'evening', label: 'Evening' },
  { id: 'bedtime', label: 'Bedtime' },
]

export type Settings = {
  name: string
  region: Region
  bands: BandSystem
  setupDone: boolean
  reminderTime: string
}

export type CheckIn = {
  date: string
  mood?: MoodId
  meds?: 'all' | 'some' | 'notyet' | 'none'
  water?: number
  move?: number
  sleepHours?: number
  sleepQuality?: 'well' | 'okay' | 'poorly'
  talked?: 'yes' | 'notyet'
  note?: string
  savedAt?: string
}

export type BpReading = {
  id: string
  date: string
  time: string
  sys: number
  dia: number
  pulse?: number
  arm?: 'left' | 'right'
  note?: string
}

export type Med = {
  id: string
  name: string
  dose: string
  purpose: string
  slots: Slot[]
  food: string
  perDay?: number
  pillsLeft?: number
  countedOn?: string
}

export type JournalEntry = {
  id: string
  date: string
  mood?: MoodId
  did: string
  good: string
  worry: string
  notes: string
  forDoctor: boolean
}

export type Symptom = { what: string; since: string; often: string; better: string }

export type Visit = {
  date: string
  time: string
  withWho: string
  reason: string
  concerns: string[]
  symptoms: Symptom[]
  questions: string[]
  includeMeds: boolean
  includeBp: boolean
  includeCheckins: boolean
  includeJournal: boolean
  said: string
  medChanges: string
  nextSteps: string
}

export type Emergency = Record<
  | 'fullName'
  | 'dob'
  | 'address'
  | 'conditions'
  | 'allergies'
  | 'medicines'
  | 'devices'
  | 'doctorName'
  | 'doctorPhone'
  | 'pharmacy'
  | 'hospital'
  | 'contact1Name'
  | 'contact1Rel'
  | 'contact1Phone'
  | 'contact2Name'
  | 'contact2Rel'
  | 'contact2Phone'
  | 'documents'
  | 'notes',
  string
>

export type WaistEntry = { id: string; date: string; waistCm: number; heightCm: number; weightKg?: number }

export type State = {
  settings: Settings
  checkins: Record<string, CheckIn>
  bp: BpReading[]
  meds: Med[]
  medLog: Record<string, Record<string, boolean>>
  journal: JournalEntry[]
  visit: Visit
  emergency: Emergency
  emergencyUpdated?: string
  safety: Record<string, boolean>
  fallQs: Record<string, 'yes' | 'no' | undefined>
  waistUnit: 'imperial' | 'metric'
  waist: WaistEntry[]
}

export const EMPTY_VISIT: Visit = {
  date: '',
  time: '',
  withWho: '',
  reason: '',
  concerns: ['', '', ''],
  symptoms: [],
  questions: [],
  includeMeds: true,
  includeBp: true,
  includeCheckins: true,
  includeJournal: true,
  said: '',
  medChanges: '',
  nextSteps: '',
}

export const EMPTY_EMERGENCY: Emergency = {
  fullName: '',
  dob: '',
  address: '',
  conditions: '',
  allergies: '',
  medicines: '',
  devices: '',
  doctorName: '',
  doctorPhone: '',
  pharmacy: '',
  hospital: '',
  contact1Name: '',
  contact1Rel: '',
  contact1Phone: '',
  contact2Name: '',
  contact2Rel: '',
  contact2Phone: '',
  documents: '',
  notes: '',
}

export function emptyState(): State {
  return {
    settings: { name: '', region: 'us', bands: 'aha', setupDone: false, reminderTime: '09:00' },
    checkins: {},
    bp: [],
    meds: [],
    medLog: {},
    journal: [],
    visit: EMPTY_VISIT,
    emergency: EMPTY_EMERGENCY,
    safety: {},
    fallQs: {},
    waistUnit: 'imperial',
    waist: [],
  }
}

function load(): State {
  const base = emptyState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<State>
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      visit: { ...EMPTY_VISIT, ...(parsed.visit ?? {}) },
      emergency: { ...EMPTY_EMERGENCY, ...(parsed.emergency ?? {}) },
      checkins: parsed.checkins ?? {},
      bp: Array.isArray(parsed.bp) ? parsed.bp : [],
      meds: Array.isArray(parsed.meds) ? parsed.meds : [],
      medLog: parsed.medLog ?? {},
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      safety: parsed.safety ?? {},
      fallQs: parsed.fallQs ?? {},
      waist: Array.isArray(parsed.waist) ? parsed.waist : [],
    }
  } catch {
    return base
  }
}

type Ctx = {
  state: State
  update: (fn: (current: State) => State) => void
  storageOk: boolean
  print: (title: string, node: ReactNode) => void
}

const BuddyContext = createContext<Ctx | null>(null)

export function BuddyProvider({ children, onPrint }: { children: ReactNode; onPrint: (title: string, node: ReactNode) => void }) {
  const [state, setState] = useState<State>(() => load())
  const [storageOk, setStorageOk] = useState(true)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Private windows and full storage still work for this visit; the banner says so.
      queueMicrotask(() => setStorageOk(false))
    }
  }, [state])

  const update = useCallback((fn: (current: State) => State) => setState((current) => fn(current)), [])
  const value = useMemo(() => ({ state, update, storageOk, print: onPrint }), [state, update, storageOk, onPrint])
  return <BuddyContext.Provider value={value}>{children}</BuddyContext.Provider>
}

export function useBuddy() {
  const ctx = useContext(BuddyContext)
  if (!ctx) throw new Error('useBuddy must be used inside BuddyProvider')
  return ctx
}

// ---------------------------------------------------------------- derived helpers

export function streakInfo(checkins: Record<string, CheckIn>, today: string, addDays: (k: string, n: number) => string) {
  const has = (key: string) => Boolean(checkins[key]?.savedAt)
  let current = 0
  let cursor = has(today) ? today : addDays(today, -1)
  while (has(cursor)) {
    current += 1
    cursor = addDays(cursor, -1)
  }
  const keys = Object.keys(checkins).filter(has).sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const key of keys) {
    run = prev && addDays(prev, 1) === key ? run + 1 : 1
    best = Math.max(best, run)
    prev = key
  }
  return { current, best, total: keys.length, doneToday: has(today) }
}

export function dosesFor(meds: Med[]) {
  return meds.flatMap((med) => med.slots.map((slot) => ({ med, slot, key: `${med.id}:${slot}` })))
}
