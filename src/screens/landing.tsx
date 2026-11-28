import { Link } from 'react-router-dom'
import { ChevronRight, Smartphone, ClipboardList, BarChart3, Info } from 'lucide-react'
import { useApp } from '../state'
import { Avatar } from '../ui'

export const PERSONAS = [
  { id: 'linh', name: 'Linh, 15', hood: 'Cambie East', initials: 'L', tag: 'linhTag' },
  { id: 'sameer', name: 'Sameer, 16', hood: 'Blundell', initials: 'S', tag: 'sameerTag' },
  { id: 'leo', name: 'Leo, 14', hood: 'City Centre', initials: 'L', tag: 'leoTag' },
] as const

export function Landing() {
  const { t } = useApp()
  const fromQr = new URLSearchParams(location.search).get('src') === 'qr'
  const explore = [
    { to: '/youth/find', label: t.youthApp, sub: t.youthAppSub, Icon: Smartphone },
    { to: '/worker', label: t.workerView, sub: t.workerViewSub, Icon: ClipboardList },
    { to: '/city', label: t.cityView, sub: t.cityViewSub, Icon: BarChart3 },
  ]
  return (
    <section className="anim-screen px-4 pt-6 pb-10">
      {fromQr && <p className="mb-3 inline-flex rounded-full bg-relay-soft px-3 py-1 text-[14px] font-semibold text-relay-ink">{t.welcomeJudges}</p>}
      <h1 className="text-[34px] leading-[1.08] font-extrabold">{t.heroTitle}</h1>
      <p className="mt-2 text-[19px] text-ink-2">{t.heroSub}</p>
      <div className="mt-5 flex items-center gap-1" aria-hidden>
        <span className="h-1 w-16 rounded-full bg-gap" /><span className="size-2 rounded-full border-2 border-ink-2" /><span className="h-1 flex-1 rounded-full bg-relay" />
      </div>

      <h2 className="mt-7 text-[22px] font-bold">{t.walkTitle}</h2>
      <p className="mt-1 text-ink-2">{t.walkSub}</p>
      <ul className="mt-4 grid gap-3">
        {PERSONAS.map((p) => (
          <li key={p.id}>
            <Link to={`/story/${p.id}/1`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 active:bg-sand">
              <Avatar initials={p.initials} size={52} />
              <span className="min-w-0 flex-1">
                <span className="block text-[19px] font-bold">{p.name} <span className="text-[15px] font-normal text-ink-2">· {p.hood}</span></span>
                <span className="block text-[15px] text-ink-2">{t[p.tag]}</span>
              </span>
              <ChevronRight size={22} className="shrink-0 text-ink-2" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[13px] text-ink-2">{t.fictional}</p>

      <h2 className="mt-8 text-[22px] font-bold">{t.exploreTitle}</h2>
      <ul className="mt-3 grid gap-2">
        {explore.map(({ to, label, sub, Icon }) => (
          <li key={to}>
            <Link to={to} className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
              <Icon size={22} className="shrink-0 text-relay" aria-hidden />
              <span className="flex-1"><span className="block font-bold">{label}</span><span className="block text-[14px] text-ink-2">{sub}</span></span>
              <ChevronRight size={20} className="text-ink-2" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/about" className="mt-4 inline-flex h-12 items-center gap-2 font-semibold text-relay-ink underline underline-offset-4"><Info size={18} aria-hidden />{t.aboutLink}</Link>
      <p className="mt-6 text-[13px] text-ink-2">{t.nothingStored} {t.demoTranslations}</p>
    </section>
  )
}

export function About() {
  const { t } = useApp()
  const parts = [[t.a1t, t.a1b], [t.a2t, t.a2b], [t.a3t, t.a3b], [t.a4t, t.a4b]]
  return (
    <section className="anim-screen px-4 pt-6 pb-10">
      <h1 className="text-[30px] leading-tight font-bold">{t.aboutTitle}</h1>
      <div className="mt-5 grid gap-6">
        {parts.map(([h, b], i) => (
          <div key={h} className="border-t border-line pt-4">
            <p className="text-[14px] font-semibold text-relay-ink">{i + 1}</p>
            <h2 className="text-[20px] font-bold">{h}</h2>
            <p className="mt-1 text-[16px] text-ink-2">{b}</p>
          </div>
        ))}
      </div>
      <Link to="/" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-ink px-5 font-semibold text-white">{t.goHome}</Link>
    </section>
  )
}
