// All data is fictional sample data. Real Richmond venues appear as locations only.
import raw from './programs.json'

export type Lang = 'en' | 'zh-Hant' | 'zh-Hans' | 'pa' | 'tl'
export type Slot = 'afterSchool' | 'evening' | 'weekend'
export type Cost = 'free' | 'subsidized'
export type Cat = 'sports' | 'arts' | 'homework' | 'newcomer' | 'volunteer' | 'jobs' | 'wellbeing'
export const HOODS = ['City Centre', 'Steveston', 'Blundell', 'Cambie East', 'Thompson', 'Broadmoor', 'Hamilton', 'East Richmond'] as const
export type Hood = (typeof HOODS)[number]

export interface Program {
  id: string; name: string; cat: Cat; venue: string; hood: Hood
  day: number; start: string; end: string; slot: Slot
  langs: Lang[]; cost: Cost; dropIn: boolean; cohort: boolean; missOk: boolean
}
export const programs = raw as Program[]

export interface Navigator { id: string; name: string; initials: string; age: number; langs: Lang[]; spoken: string; hood: Hood; hours: string }
export const navigators: Navigator[] = [
  { id: 'n1', name: 'Amy', initials: 'AL', age: 19, langs: ['zh-Hans', 'zh-Hant', 'en'], spoken: 'Mandarin · Cantonese · English', hood: 'Cambie East', hours: 'Mon–Thu, 3–8 pm' },
  { id: 'n2', name: 'Harjot', initials: 'HS', age: 20, langs: ['pa', 'en'], spoken: 'Punjabi · English', hood: 'Blundell', hours: 'Tue–Sat, 2–7 pm' },
  { id: 'n3', name: 'Mika', initials: 'MR', age: 18, langs: ['tl', 'en'], spoken: 'Tagalog · English', hood: 'City Centre', hours: 'Mon–Fri, 4–9 pm' },
  { id: 'n4', name: 'Jordan', initials: 'JK', age: 21, langs: ['en'], spoken: 'English', hood: 'Steveston', hours: 'Wed–Sun, 12–6 pm' },
]

export type CaseStatus = { kind: 'active' } | { kind: 'handoff'; week: number } | { kind: 'noContact'; days: number }
export interface Youth { id: string; initials: string; age: number; hood: Hood; status: CaseStatus; newWorker?: string; meetings: number; handoffWeek: number }
export const caseload: Youth[] = [
  { id: 'leo', initials: 'L.T.', age: 14, hood: 'City Centre', status: { kind: 'handoff', week: 3 }, newWorker: 'Sam (Touchstone)', meetings: 2, handoffWeek: 3 },
  { id: 'y2', initials: 'J.M.', age: 17, hood: 'Steveston', status: { kind: 'noContact', days: 16 }, meetings: 0, handoffWeek: 0 },
  { id: 'y3', initials: 'A.K.', age: 15, hood: 'City Centre', status: { kind: 'active' }, meetings: 0, handoffWeek: 0 },
  { id: 'y4', initials: 'R.P.', age: 16, hood: 'Steveston', status: { kind: 'handoff', week: 5 }, newWorker: 'Employment partner', meetings: 3, handoffWeek: 5 },
  { id: 'y5', initials: 'D.W.', age: 13, hood: 'City Centre', status: { kind: 'active' }, meetings: 0, handoffWeek: 0 },
  { id: 'y6', initials: 'S.N.', age: 19, hood: 'Steveston', status: { kind: 'noContact', days: 15 }, meetings: 0, handoffWeek: 0 },
]

// Sample pilot data (not actuals)
export const funnel = [400, 312, 236, 198, 161, 118]
// Case Exhibit 1 — Potus Consulting Inc. (2026)
export const hoodShares = [
  { name: 'City Centre', pct: 29.7 }, { name: 'Steveston', pct: 18.9 }, { name: 'Blundell', pct: 13.5 },
  { name: 'Cambie East', pct: 10.8 }, { name: 'Other', pct: 27.1 },
]
// Seeded participatory-budget votes
export const budgetSeed = [412, 287, 198]
