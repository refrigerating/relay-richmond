import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShieldCheck, ChevronRight, ChevronLeft, CircleCheck, Plus, TriangleAlert } from 'lucide-react'
import { caseload, type Youth } from '../data'
import { useApp } from '../state'
import { Button, Tag, Avatar } from '../ui'

const WEEKS = 6

export function ConsentBanner() {
  const { t } = useApp()
  return (
    <p className="sticky top-14 z-20 flex items-center gap-2 border-b border-line bg-relay-soft px-4 py-2.5 text-[13px] font-semibold text-relay-ink">
      <ShieldCheck size={18} className="shrink-0" aria-hidden />{t.consentBanner}
    </p>
  )
}

function StatusChip({ y }: { y: Youth }) {
  const { t, confirmed } = useApp()
  if (confirmed[y.id]) return <Tag tone="relay"><CircleCheck size={14} className="mr-1" aria-hidden />{t.connected}</Tag>
  if (y.status.kind === 'handoff') return <Tag tone="relay">{t.stHandoff(y.status.week, WEEKS)}</Tag>
  if (y.status.kind === 'noContact') return <Tag tone="gap"><TriangleAlert size={14} className="mr-1" aria-hidden />{t.stNoContact(y.status.days)}</Tag>
  return <Tag>{t.stActive}</Tag>
}

export function Caseload({ highlight, onPick }: { highlight?: string; onPick?: (id: string) => void }) {
  const { t } = useApp()
  const nav = useNavigate()
  return (
    <section className="anim-screen">
      <ConsentBanner />
      <div className="px-4 pt-5">
        <div className="flex items-center gap-3">
          <Avatar initials="M" size={52} />
          <div><h1 className="text-[24px] leading-tight font-bold">{t.workerName}</h1><p className="text-[15px] text-ink-2">{t.workerRole}</p></div>
        </div>
        <h2 className="mt-6 mb-2 text-[18px] font-bold">{t.caseload} · {caseload.length}</h2>
        <ul className="grid gap-2">
          {caseload.map((y) => (
            <li key={y.id}>
              <button onClick={() => (onPick ? onPick(y.id) : nav(`/worker/${y.id}`))}
                className={`flex w-full items-center gap-3 rounded-2xl border bg-white p-4 text-left ${highlight === y.id ? 'border-relay ring-2 ring-relay' : 'border-line'}`}>
                <Avatar initials={y.initials.replace(/\./g, '')} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-bold">{y.initials}</span>
                  <span className="block text-[14px] text-ink-2">{t.ageHood(y.age, y.hood)}</span>
                  <span className="mt-1.5 block"><StatusChip y={y} /></span>
                  {y.status.kind === 'noContact' && <span className="mt-1 block text-[13px] font-semibold text-gap-ink">{t.followUp}</span>}
                </span>
                <ChevronRight size={20} className="shrink-0 text-ink-2" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function YouthDetail({ id: idProp, embedded = false }: { id?: string; embedded?: boolean }) {
  const { t, meetings, logMeeting, confirmed, confirm } = useApp()
  const params = useParams()
  const id = idProp ?? params.id ?? 'leo'
  const y = caseload.find((c) => c.id === id) ?? caseload[0]
  const m = meetings[y.id] ?? 0
  const isDone = confirmed[y.id]
  const steps = [
    { range: [1, 2], label: t.wk12 },
    { range: [3, 4], label: t.wk34 },
    { range: [5, 6], label: t.wk56 },
  ]
  const week = y.handoffWeek
  return (
    <section className="anim-screen">
      <ConsentBanner />
      <div className="px-4 pt-4">
        {!embedded && (
          <Link to="/worker" className="-ml-2 inline-flex h-12 items-center gap-1 rounded-xl px-2 text-[15px] font-semibold text-ink-2"><ChevronLeft size={18} aria-hidden />{t.backToCaseload}</Link>
        )}
        <div className="mt-1 flex items-center gap-3">
          <Avatar initials={y.initials.replace(/\./g, '')} size={52} />
          <div><h1 className="text-[26px] leading-tight font-bold">{y.initials}</h1><p className="text-[15px] text-ink-2">{t.ageHood(y.age, y.hood)}</p></div>
        </div>

        {y.newWorker ? (
          <>
            <p className="mt-5 text-[15px] text-ink-2">{t.handoffTo} <span className="font-semibold text-ink">{y.newWorker}</span></p>
            <h2 className="mt-4 text-[18px] font-bold">{t.timelineTitle}</h2>
            <ol className="mt-3 grid gap-2">
              {steps.map((s) => {
                const state = week > s.range[1] || isDone ? 'done' : week >= s.range[0] ? 'now' : 'next'
                return (
                  <li key={s.label} className={`flex items-center gap-3 rounded-xl border p-3 ${state === 'now' ? 'border-relay bg-white' : 'border-line bg-white'}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-bold ${state === 'next' ? 'bg-sand text-ink-2' : 'bg-relay text-white'}`}>
                      {state === 'done' ? <CircleCheck size={18} aria-hidden /> : s.range[0]}
                    </span>
                    <span><span className="block text-[13px] font-semibold text-ink-2">{t.weeks(s.range[0], s.range[1])}</span><span className="block font-semibold">{s.label}</span></span>
                  </li>
                )
              })}
            </ol>

            <div className="mt-4 rounded-2xl border border-line bg-white p-5">
              <p className="text-[15px] font-semibold text-ink-2">{t.meetingsLabel}</p>
              <p className="tnum mt-1 font-display text-[44px] leading-none font-bold" aria-live="polite">{m}<span className="text-ink-2">/3</span></p>
              <div className="mt-3 flex gap-1.5" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < m ? 'bg-relay' : 'bg-line'}`} />)}</div>
              {isDone ? (
                <div className="anim-fade mt-4 rounded-xl bg-relay p-4 text-white">
                  <p className="flex items-center gap-2 text-[17px] font-bold"><CircleCheck size={22} aria-hidden />{t.confirmed}</p>
                  <p className="mt-1 text-[15px] text-white/90">{t.confirmedSub}</p>
                </div>
              ) : (
                <div className="mt-4 grid gap-2">
                  <Button variant="ghost" full disabled={m >= 3} onClick={() => logMeeting(y.id)} className="disabled:opacity-50"><Plus size={18} aria-hidden />{t.logMeeting}</Button>
                  <Button variant="relay" full disabled={m < 3} onClick={() => confirm(y.id)}>{t.confirmHandoff}</Button>
                  {m < 3 && <p className="text-[14px] text-ink-2">{t.confirmHint}</p>}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="mt-5 rounded-2xl border border-line bg-white p-5">
            <StatusChip y={y} />
            {y.status.kind === 'noContact' && <p className="mt-3 font-semibold text-gap-ink">{t.followUp}</p>}
          </div>
        )}
      </div>
    </section>
  )
}
