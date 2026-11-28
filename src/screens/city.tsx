import { funnel, hoodShares } from '../data'
import { useApp } from '../state'
import { Tag } from '../ui'

export function City() {
  const { t } = useApp()
  const drops = funnel.slice(1).map((n, i) => funnel[i] - n)
  const worst = drops.indexOf(Math.max(...drops)) + 1 // stage index after the biggest drop
  const kpis = [
    { label: t.kpiNoGap, value: '92%' },
    { label: t.kpiSubsidy, value: '27% → 48%' },
    { label: t.kpiReferral, value: t.kpiReferralVal },
  ]
  return (
    <section className="anim-screen px-4 pt-5">
      <p className="text-[14px] font-semibold text-ink-2">{t.citySub}</p>
      <h1 className="text-[30px] leading-tight font-bold">{t.cityTitle}</h1>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col rounded-2xl border border-line bg-white p-3">
            <Tag tone="sand">{t.target}</Tag>
            <p className="tnum mt-2 font-display text-[20px] leading-tight font-bold text-relay-ink">{k.value}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink-2">{k.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-ink-2">{t.kpiNote}</p>

      <div className="mt-5 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-[18px] font-bold">{t.funnelTitle}</h2>
        <p className="text-[13px] text-ink-2">{t.sampleData}</p>
        <figure className="mt-4" aria-label={t.funnelTitle}>
          <ul className="grid gap-2.5">
            {funnel.map((n, i) => {
              const hi = i === worst
              const last = i === funnel.length - 1
              return (
                <li key={i}>
                  <div className="flex justify-between text-[14px]">
                    <span className={hi ? 'font-bold text-gap-ink' : ''}>{t.stages[i]}</span>
                    <span className="tnum font-semibold">{n}</span>
                  </div>
                  <div className="mt-1 h-3 rounded-full bg-paper">
                    <div className="h-3 rounded-full" style={{ width: `${(n / funnel[0]) * 100}%`, background: hi ? 'var(--color-gap)' : last ? 'var(--color-relay)' : '#B9B3A6' }} />
                  </div>
                </li>
              )
            })}
          </ul>
          <figcaption className="mt-4 rounded-xl bg-gap-soft p-3 text-[15px] font-semibold text-gap-ink">{t.biggestDrop(t.stages[worst - 1], t.stages[worst])}</figcaption>
        </figure>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-[18px] font-bold">{t.hoodTitle}</h2>
        <p className="text-[13px] text-ink-2">{t.hoodSource}</p>
        <svg viewBox="0 0 320 190" className="mt-4 w-full" role="img" aria-label={hoodShares.map((h) => `${h.name} ${h.pct}%`).join(', ')}>
          {hoodShares.map((h, i) => {
            const w = (h.pct / 30) * 170
            const y = i * 38
            return (
              <g key={h.name}>
                <text x="0" y={y + 20} fontSize="13" fill="var(--color-ink)">{h.name}</text>
                <rect x="95" y={y + 6} width={w} height="20" rx="4" fill={h.name === 'Other' ? '#B9B3A6' : 'var(--color-ink)'} />
                <text x={95 + w + 6} y={y + 21} fontSize="13" fontWeight="700" fill="var(--color-ink)">{h.pct}%</text>
              </g>
            )
          })}
        </svg>
      </div>
    </section>
  )
}
