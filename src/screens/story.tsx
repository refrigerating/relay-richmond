import { useEffect, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CircleCheck, X } from 'lucide-react'
import { useApp } from '../state'
import { LangList, Button } from '../ui'
import { Find, Qualify, Talk, Me, ProgramDetail } from './youth'
import { Caseload, YouthDetail } from './worker'
import { programs, type Lang } from '../data'
import { PERSONAS } from './landing'
import type { Dict } from '../i18n'

type CaptionKey = { [K in keyof Dict]: Dict[K] extends string ? K : never }[keyof Dict]
interface Step { caption: CaptionKey; render: () => ReactNode; onEnter?: () => void; onNext?: () => void }

function useStories(): Record<string, { end: CaptionKey; steps: Step[] }> {
  const app = useApp()
  const sameerProgram = programs.find((p) => p.id === 'p03')!
  return {
    linh: {
      end: 'linhEnd',
      steps: [
        { caption: 'linh1', render: () => <div className="px-4 pt-4"><LangList current={app.lang} highlight="zh-Hans" onPick={(l: Lang) => app.setLang(l)} /></div>,
          onNext: () => app.setLang('zh-Hans') },
        { caption: 'linh2', render: () => <Qualify preset={[0, 1, 1, 0]} /> },
        { caption: 'linh3', render: () => <Talk focus="zh-Hans" /> },
        { caption: 'linh4', render: () => <Find preset={{ hood: 'Cambie East', slot: 'afterSchool', myLang: true }} highlight="p04" /> },
      ],
    },
    sameer: {
      end: 'sameerEnd',
      steps: [
        { caption: 'sameer1', render: () => <Find preset={{ day: 2, slot: 'evening', hood: 'Blundell' }} highlight="p03" /> },
        { caption: 'sameer2', render: () => <div className="px-4 pt-4"><ProgramDetail p={sameerProgram} inline /></div> },
        { caption: 'sameer3', render: () => <Me />, onEnter: () => app.ensureSaved('p03') },
      ],
    },
    leo: {
      end: 'leoEnd',
      steps: [
        { caption: 'leo1', render: () => <Caseload highlight="leo" />, onEnter: app.resetStory },
        { caption: 'leo2', render: () => <YouthDetail id="leo" embedded /> },
        { caption: 'leo3', render: () => <YouthDetail id="leo" embedded />, onEnter: () => { for (let i = 0; i < 3; i++) app.logMeeting('leo') } },
      ],
    },
  }
}

export function Story() {
  const { who = '', step = '1' } = useParams()
  const { t } = useApp()
  const nav = useNavigate()
  const stories = useStories()
  const story = stories[who]
  const i = Number(step)
  const n = story?.steps.length ?? 0
  const cur = story?.steps[i - 1]
  // run each step's setup once on entry
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { cur?.onEnter?.(); window.scrollTo(0, 0) }, [who, i])
  if (!story || !(i >= 1 && i <= n + 1)) return <Navigate to="/" replace />

  if (i === n + 1) return <EndCard who={who} text={t[story.end]} />

  const go = (to: number) => { if (to > i) cur?.onNext?.(); nav(`/story/${who}/${to}`) }
  return (
    <div className="pb-28">
      <div className="sticky top-14 z-20 border-b border-line bg-ink px-4 pt-3 pb-4 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-white/75">{PERSONAS.find((p) => p.id === who)?.name} · {t.storyStep(i, n)}</p>
          <Link to="/" className="-mr-2 flex h-10 items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-white/85"><X size={16} aria-hidden />{t.exitStory}</Link>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>{Array.from({ length: n }, (_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k < i ? 'bg-[#3FB3A2]' : 'bg-white/25'}`} />)}</div>
        <p key={i} className="anim-fade mt-3 text-[17px] leading-snug font-semibold" aria-live="polite">{t[cur!.caption]}</p>
      </div>
      <div key={`${who}-${i}`}>{cur!.render()}</div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-[480px] gap-2 p-3">
          <Button variant="ghost" onClick={() => (i > 1 ? go(i - 1) : nav('/'))} aria-label={t.back}><ChevronLeft size={20} aria-hidden /></Button>
          <Button full onClick={() => go(i + 1)}>{t.next}<ChevronRight size={20} aria-hidden /></Button>
        </div>
      </div>
    </div>
  )
}

function EndCard({ who, text }: { who: string; text: string }) {
  const { t } = useApp()
  const others = PERSONAS.filter((p) => p.id !== who)
  return (
    <section className="anim-screen flex min-h-[calc(100dvh-56px)] flex-col items-center px-6 pt-14 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-relay text-white"><CircleCheck size={56} strokeWidth={2.2} aria-hidden /></span>
      <h1 className="mt-5 text-[36px] font-extrabold">{t.connected}</h1>
      <p className="mt-2 max-w-[34ch] text-[18px] text-ink-2">{text}</p>
      <p className="mt-10 text-[15px] font-semibold text-ink-2">{t.tryAnother}</p>
      <div className="mt-3 grid w-full max-w-[360px] gap-2">
        {others.map((p) => (
          <Link key={p.id} to={`/story/${p.id}/1`} className="flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 font-semibold">
            {p.name}<ChevronRight size={18} aria-hidden />
          </Link>
        ))}
        <Link to="/" className="mt-2 flex min-h-12 items-center justify-center rounded-xl bg-ink px-4 font-semibold text-white">{t.goHome}</Link>
      </div>
    </section>
  )
}
