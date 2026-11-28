import { useMemo, useState, useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, CircleCheck, MessageCircle, User, Bookmark, BookmarkCheck, CalendarPlus, MapPin, Clock, Lock, Users, RefreshCw, MessageSquare, Phone } from 'lucide-react'
import { programs, navigators, budgetSeed, HOODS, type Program, type Slot, type Lang } from '../data'
import { LANGS } from '../i18n'
import { useApp } from '../state'
import { Button, Chip, Tag, Avatar } from '../ui'

/* ---------- shell ---------- */
export function YouthShell() {
  const { t } = useApp()
  const tabs = [
    { to: 'find', label: t.tabFind, Icon: Search },
    { to: 'qualify', label: t.tabQualify, Icon: CircleCheck },
    { to: 'talk', label: t.tabTalk, Icon: MessageCircle },
    { to: 'me', label: t.tabMe, Icon: User },
  ]
  return (
    <>
      <div className="pb-24"><Outlet /></div>
      <nav aria-label="Youth app" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto grid max-w-[480px] grid-cols-4">
          {tabs.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink to={`/youth/${to}`} className={({ isActive }) => `flex h-16 flex-col items-center justify-center gap-1 text-[12px] font-semibold ${isActive ? 'text-relay-ink' : 'text-ink-2'}`}>
                {({ isActive }) => (<><Icon size={22} strokeWidth={isActive ? 2.4 : 2} aria-hidden /><span className="max-w-full truncate px-1">{label}</span></>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')
function downloadIcs(p: Program) {
  const now = new Date()
  const d = new Date(now)
  d.setDate(now.getDate() + ((p.day - now.getDay() + 7) % 7 || 7))
  const stamp = (hm: string) => { const [h, m] = hm.split(':'); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${h}${m}00` }
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RELAY demo//EN', 'BEGIN:VEVENT', `UID:${p.id}-${Date.now()}@relay-demo`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;TZID=America/Vancouver:${stamp(p.start)}`, `DTEND;TZID=America/Vancouver:${stamp(p.end)}`,
    'RRULE:FREQ=WEEKLY', `SUMMARY:${p.name}`, `LOCATION:${p.venue}, Richmond BC`, 'DESCRIPTION:RELAY demo (sample program)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = `${p.id}-relay.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function ProgramFacts({ p }: { p: Program }) {
  const { t } = useApp()
  return (
    <>
      <p className="flex items-center gap-1.5 text-[15px] text-ink-2"><Clock size={16} aria-hidden />{t.days[p.day]} · {p.start}–{p.end}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-ink-2"><MapPin size={16} aria-hidden />{p.venue} · {p.hood}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag tone={p.cost === 'free' ? 'relay' : 'sand'}>{p.cost === 'free' ? t.free : t.subsidized}</Tag>
        {p.dropIn && <Tag>{t.dropIn}</Tag>}
        {p.cohort && <Tag>{t.cohort}</Tag>}
        {p.langs.filter((l) => l !== 'en').map((l) => <Tag key={l}>{LANGS.find((x) => x.code === l)!.native}</Tag>)}
      </div>
    </>
  )
}

export function ProgramDetail({ p, inline = false }: { p: Program; inline?: boolean }) {
  const { t, saved, toggleSave, showToast, closeSheet } = useApp()
  const nav = useNavigate()
  const isSaved = saved.includes(p.id)
  return (
    <div className={inline ? 'rounded-2xl border border-line bg-white p-5' : ''}>
      {inline && <h2 className="mb-2 text-[24px] leading-tight font-bold">{p.name}</h2>}
      <p className="mb-2 text-[14px] font-semibold text-ink-2">{t.cats[p.cat]}</p>
      <ProgramFacts p={p} />
      {p.missOk && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-relay-soft px-4 py-3 text-[15px] font-semibold text-relay-ink">
          <RefreshCw size={18} aria-hidden />{t.missOk}
        </p>
      )}
      <div className="mt-5 grid gap-2">
        <Button variant={isSaved ? 'relay' : 'primary'} full onClick={() => toggleSave(p.id)} aria-pressed={isSaved}>
          {isSaved ? <BookmarkCheck size={20} aria-hidden /> : <Bookmark size={20} aria-hidden />}{isSaved ? t.saved : t.save}
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={() => { closeSheet(); nav('/youth/talk') }}><MessageCircle size={18} aria-hidden />{t.askNavigator}</Button>
          <Button variant="ghost" onClick={() => { downloadIcs(p); showToast(t.calendarAdded) }}><CalendarPlus size={18} aria-hidden />{t.addCalendar}</Button>
        </div>
      </div>
    </div>
  )
}

/* ---------- Find ---------- */
export interface FindPreset { day?: number; slot?: Slot; hood?: string; cost?: 'free'; myLang?: boolean }
export function Find({ preset, highlight }: { preset?: FindPreset; highlight?: string }) {
  const { t, lang, openSheet } = useApp()
  const [params] = useSearchParams()
  const [day, setDay] = useState<number | null>(preset?.day ?? null)
  const [slot, setSlot] = useState<Slot | null>(preset?.slot ?? null)
  const [hood, setHood] = useState<string | null>(preset?.hood ?? null)
  const [free, setFree] = useState(preset?.cost === 'free' || params.get('cost') === 'free')
  const [myLang, setMyLang] = useState(preset?.myLang ?? false)
  const list = useMemo(() => programs.filter((p) =>
    (day === null || p.day === day) && (slot === null || p.slot === slot) && (hood === null || p.hood === hood) &&
    (!free || p.cost === 'free') && (!myLang || p.langs.includes(lang))), [day, slot, hood, free, myLang, lang])
  const any = day !== null || slot !== null || hood !== null || free || myLang
  const clear = () => { setDay(null); setSlot(null); setHood(null); setFree(false); setMyLang(false) }
  const open = (p: Program) => openSheet({ title: p.name, body: <ProgramDetail p={p} /> })
  const slots: [Slot, string][] = [['afterSchool', t.slotAfterSchool], ['evening', t.slotEvening], ['weekend', t.slotWeekend]]
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div><p className="mb-2 px-4 text-[14px] font-semibold text-ink-2">{label}</p>
      <div className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{children}</div></div>
  )
  return (
    <section className="anim-screen pt-5">
      <div className="px-4">
        <h1 className="text-[30px] leading-tight font-bold">{t.findTitle}</h1>
        <p className="mt-1 text-ink-2">{t.findSub}</p>
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4">
        <Row label={t.whenFree}>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <Chip key={d} on={day === d} onClick={() => setDay(day === d ? null : d)}>{t.days[d]}</Chip>)}
        </Row>
        <div className="-mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {slots.map(([s, l]) => <Chip key={s} on={slot === s} onClick={() => setSlot(slot === s ? null : s)}>{l}</Chip>)}
        </div>
        <Row label={t.hood}>
          {HOODS.map((h) => <Chip key={h} on={hood === h} onClick={() => setHood(hood === h ? null : h)}>{h}</Chip>)}
        </Row>
        <Row label={`${t.cost} · ${t.langLabel}`}>
          <Chip on={free} onClick={() => setFree(!free)}>{t.free}</Chip>
          <Chip on={myLang} onClick={() => setMyLang(!myLang)}>{t.langFilter}</Chip>
        </Row>
      </div>
      <div className="mt-6 flex items-center justify-between px-4">
        <p className="text-[16px] font-semibold" aria-live="polite">{t.results(list.length)}</p>
        {any && <button onClick={clear} className="h-12 px-2 text-[15px] font-semibold text-relay-ink underline underline-offset-4">{t.clearFilters}</button>}
      </div>
      {list.length === 0 ? (
        <div className="mx-4 mt-3 rounded-2xl border border-line bg-white p-6 text-center">
          <p className="text-[18px] font-semibold">{t.emptyTitle}</p>
          <p className="mt-1 text-ink-2">{t.emptySub}</p>
          <Link to="/youth/talk" className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 font-semibold text-white"><MessageCircle size={18} aria-hidden />{t.askNavigator}</Link>
        </div>
      ) : (
        <ul className="mt-2 grid gap-3 px-4">
          {list.map((p) => (
            <li key={p.id}>
              <button onClick={() => open(p)} className={`w-full rounded-2xl border bg-white p-4 text-left ${highlight === p.id ? 'border-relay ring-2 ring-relay' : 'border-line'}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[18px] leading-snug font-bold">{p.name}</h3>
                  <Tag tone={p.cost === 'free' ? 'relay' : 'sand'}>{p.cost === 'free' ? t.free : t.subsidized}</Tag>
                </div>
                <p className="mt-1 text-[15px] text-ink-2">{t.days[p.day]} · {p.start}–{p.end}</p>
                <p className="text-[15px] text-ink-2">{p.venue}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.dropIn && <Tag>{t.dropIn}</Tag>}
                  {p.cohort && <Tag>{t.cohort}</Tag>}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/* ---------- Qualify ---------- */
export function Qualify({ preset }: { preset?: number[] }) {
  const { t } = useApp()
  const nav = useNavigate()
  const [a, setA] = useState<number[]>(preset ?? [])
  useEffect(() => { if (preset) setA(preset) }, [preset])
  const qs = [
    { q: t.qAge, opts: t.ageOpts },
    { q: t.qHousehold, opts: t.hhOpts },
    { q: t.qAssist, opts: [t.yes, t.no, t.notSure] },
    { q: t.qReferred, opts: [t.yes, t.no, t.notSure] },
  ]
  const step = a.length
  const done = step >= qs.length
  const likely = done && (a[2] === 0 || a[3] === 0)
  return (
    <section className="anim-screen px-4 pt-5">
      <h1 className="text-[30px] leading-tight font-bold">{t.qualifyTitle}</h1>
      <p className="mt-1 text-ink-2">{t.qualifySub}</p>
      <div className="mt-5 flex gap-1.5" aria-hidden>
        {qs.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-relay' : 'bg-line'}`} />)}
      </div>
      {!done ? (
        <div key={step} className="anim-screen mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-[14px] font-semibold text-ink-2">{t.stepOf(step + 1, qs.length)}</p>
          <h2 className="mt-1 text-[22px] leading-snug font-bold">{qs[step].q}</h2>
          <div className="mt-4 grid gap-2">
            {qs[step].opts.map((o, i) => <Button key={o} variant="ghost" full className="justify-start" onClick={() => setA([...a, i])}>{o}</Button>)}
          </div>
          {step > 0 && <button onClick={() => setA(a.slice(0, -1))} className="mt-3 h-12 text-[15px] font-semibold text-ink-2">← {t.back}</button>}
        </div>
      ) : (
        <div className="anim-screen mt-5">
          <div className={`rounded-2xl p-5 ${likely ? 'bg-relay text-white' : 'border border-line bg-sand'}`}>
            <CircleCheck size={32} aria-hidden className={likely ? '' : 'text-ink-2'} />
            <h2 className="mt-2 text-[24px] leading-tight font-bold">{likely ? t.likelyTitle : t.checkTitle}</h2>
            <p className={`mt-2 ${likely ? 'text-white/90' : 'text-ink-2'}`}>{likely ? t.likelySub : t.checkSub}</p>
          </div>
          <div className="mt-3 grid gap-2">
            <Button full onClick={() => nav('/youth/talk')}><MessageCircle size={18} aria-hidden />{t.talkCta}</Button>
            <Button variant="ghost" full onClick={() => nav('/youth/find?cost=free')}>{t.freeCta}</Button>
            <button onClick={() => setA([])} className="h-12 text-[15px] font-semibold text-ink-2">{t.restart}</button>
          </div>
        </div>
      )}
      <p className="mt-5 flex items-center gap-2 text-[14px] text-ink-2"><Lock size={16} aria-hidden />{t.precheck}</p>
    </section>
  )
}

/* ---------- Talk ---------- */
export function Talk({ focus }: { focus?: Lang }) {
  const { t, lang, openSheet } = useApp()
  const [pick, setPick] = useState<Lang>(focus ?? lang)
  const sorted = [...navigators].sort((x, y) => Number(y.langs.includes(pick)) - Number(x.langs.includes(pick)))
  const demo = (name: string, ch: string) => openSheet({
    title: t.demoSheetTitle,
    body: <><p className="text-[17px]">{t.demoSheetBody(name, ch)}</p><p className="mt-3 flex items-center gap-2 text-[14px] text-ink-2"><Lock size={16} aria-hidden />{t.nothingStored}</p></>,
  })
  return (
    <section className="anim-screen pt-5">
      <div className="px-4">
        <h1 className="text-[30px] leading-tight font-bold">{t.talkTitle}</h1>
        <p className="mt-1 text-ink-2">{t.talkSub}</p>
      </div>
      <p className="mt-5 mb-2 px-4 text-[14px] font-semibold text-ink-2">{t.chooseLang}</p>
      <div className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {LANGS.map((l) => <Chip key={l.code} on={pick === l.code} onClick={() => setPick(l.code)}>{l.native}</Chip>)}
      </div>
      <ul className="mt-4 grid gap-3 px-4">
        {sorted.map((n, i) => {
          const match = n.langs.includes(pick)
          return (
            <li key={n.id} className={`rounded-2xl border bg-white p-4 ${i === 0 && match ? 'border-relay ring-2 ring-relay' : 'border-line'}`}>
              <div className="flex items-center gap-3">
                <Avatar initials={n.initials} size={52} />
                <div className="min-w-0">
                  <p className="text-[18px] font-bold">{n.name}, {n.age} <span className="text-[14px] font-normal text-ink-2">· {n.hood}</span></p>
                  <p className="text-[14px] text-ink-2">{t.speaks}: {n.spoken}</p>
                </div>
              </div>
              <p className="mt-2 text-[14px] text-ink-2">{t.replies} · {t.available}: {n.hours}</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Button variant={i === 0 && match ? 'relay' : 'ghost'} className="px-2" onClick={() => demo(n.name, t.text)}><Phone size={16} aria-hidden />{t.text}</Button>
                <Button variant="ghost" className="px-2" onClick={() => demo(n.name, 'WhatsApp')}><MessageSquare size={16} aria-hidden />{t.whatsapp}</Button>
                <Button variant="ghost" className="px-2" onClick={() => demo(n.name, t.wechat)}><MessageCircle size={16} aria-hidden />{t.wechat}</Button>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 flex items-center gap-2 px-4 text-[14px] text-ink-2"><Lock size={16} aria-hidden />{t.nothingStored}</p>
    </section>
  )
}

/* ---------- Me ---------- */
export function Me() {
  const { t, saved, pulse, setPulse, vote, setVote, openSheet } = useApp()
  const savedPrograms = programs.filter((p) => saved.includes(p.id))
  const counts = budgetSeed.map((c, i) => c + (vote === i ? 1 : 0))
  const total = counts.reduce((a, b) => a + b, 0)
  return (
    <section className="anim-screen px-4 pt-5">
      <h1 className="text-[30px] leading-tight font-bold">{t.meTitle}</h1>

      <h2 className="mt-6 text-[20px] font-bold">{t.savedTitle}</h2>
      {savedPrograms.length === 0 ? (
        <p className="mt-2 rounded-2xl border border-dashed border-line p-4 text-ink-2">{t.savedEmpty}</p>
      ) : (
        <ul className="mt-2 grid gap-2">
          {savedPrograms.map((p) => (
            <li key={p.id}>
              <button onClick={() => openSheet({ title: p.name, body: <ProgramDetail p={p} /> })} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left">
                <BookmarkCheck size={22} className="shrink-0 text-relay" aria-hidden />
                <span className="min-w-0"><span className="block font-bold">{p.name}</span><span className="block text-[14px] text-ink-2">{t.days[p.day]} · {p.start}–{p.end} · {p.hood}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-[20px] leading-snug font-bold">{t.pulseTitle}</h2>
        <div className="mt-4 grid grid-cols-5 gap-2" role="radiogroup" aria-label={t.pulseTitle}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={pulse === n} onClick={() => setPulse(n)}
              className={`h-12 rounded-xl border text-[18px] font-bold ${pulse === n ? 'border-relay bg-relay text-white' : 'border-line bg-paper'}`}>{n}</button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[13px] text-ink-2"><span>{t.pulseLow}</span><span>{t.pulseHigh}</span></div>
        {pulse !== null && <p className="anim-fade mt-3 rounded-xl bg-relay-soft p-3 text-[15px] text-relay-ink">{t.pulseThanks}</p>}
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-[20px] leading-snug font-bold">{t.voteTitle}</h2>
        <p className="mt-1 text-[15px] text-ink-2">{t.voteSub}</p>
        <ul className="mt-4 grid gap-2">
          {t.voteOpts.map((o, i) => {
            const pct = Math.round((counts[i] / total) * 100)
            return (
              <li key={o}>
                <button onClick={() => setVote(i)} aria-pressed={vote === i}
                  className={`relative w-full overflow-hidden rounded-xl border p-3 text-left ${vote === i ? 'border-relay' : 'border-line'}`}>
                  <span aria-hidden className="absolute inset-y-0 left-0 bg-relay-soft transition-[width] duration-200" style={{ width: vote === null ? 0 : `${pct}%` }} />
                  <span className="relative flex items-center justify-between gap-3">
                    <span className="font-semibold">{o}</span>
                    {vote !== null && <span className="tnum shrink-0 font-bold">{pct}%</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-[13px] text-ink-2">{vote !== null ? `${t.voted} · ${t.votes(total)}` : t.votes(total)}</p>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[14px] text-ink-2"><Users size={16} aria-hidden />{t.nothingStored}</p>
    </section>
  )
}
