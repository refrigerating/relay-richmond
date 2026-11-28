import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { en, loaders, LANGS, type Dict } from './i18n'
import { caseload, type Lang } from './data'

// In-memory app state. Only the language choice touches localStorage (wrapped; works without it).
interface Sheet { title: string; body: ReactNode }
interface AppState {
  lang: Lang; setLang: (l: Lang) => void; t: Dict
  saved: string[]; toggleSave: (id: string) => void; ensureSaved: (id: string) => void
  pulse: number | null; setPulse: (n: number) => void
  vote: number | null; setVote: (n: number) => void
  meetings: Record<string, number>; logMeeting: (id: string) => void
  confirmed: Record<string, boolean>; confirm: (id: string) => void
  sheet: Sheet | null; openSheet: (s: Sheet) => void; closeSheet: () => void
  toast: string | null; showToast: (s: string) => void
  resetStory: () => void
}
const Ctx = createContext<AppState | null>(null)

const readLang = (): Lang => {
  try {
    const v = localStorage.getItem('relay-lang') as Lang | null
    return v && LANGS.some((l) => l.code === v) ? v : 'en'
  } catch { return 'en' }
}
const initialMeetings = () => Object.fromEntries(caseload.map((y) => [y.id, y.meetings]))

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang)
  const [saved, setSaved] = useState<string[]>([])
  const [pulse, setPulse] = useState<number | null>(null)
  const [vote, setVote] = useState<number | null>(null)
  const [meetings, setMeetings] = useState<Record<string, number>>(initialMeetings)
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({})
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const setLang = (l: Lang) => {
    setLangState(l)
    try { localStorage.setItem('relay-lang', l) } catch { /* private mode: keep in memory */ }
  }
  const [dict, setDict] = useState<Dict>(en)
  useEffect(() => {
    document.documentElement.lang = lang
    if (lang === 'en') { setDict(en); return }
    let live = true
    loaders[lang]().then((m) => live && setDict(m.default)).catch(() => live && setDict(en))
    return () => { live = false }
  }, [lang])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(id)
  }, [toast])

  const value: AppState = {
    lang, setLang, t: dict,
    saved, toggleSave: (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    ensureSaved: (id) => setSaved((s) => (s.includes(id) ? s : [...s, id])),
    pulse, setPulse, vote, setVote,
    meetings, logMeeting: (id) => setMeetings((m) => ({ ...m, [id]: Math.min(3, (m[id] ?? 0) + 1) })),
    confirmed, confirm: (id) => setConfirmed((c) => ({ ...c, [id]: true })),
    sheet, openSheet: setSheet, closeSheet: () => setSheet(null),
    toast, showToast: setToast,
    resetStory: () => { setMeetings(initialMeetings()); setConfirmed({}) },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useApp = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside provider')
  return v
}
