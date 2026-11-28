import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { Languages, X, Check } from 'lucide-react'
import { useApp } from './state'
import { LANGS, langShort } from './i18n'

export function TopBar() {
  const { t, lang, setLang, openSheet, closeSheet } = useApp()
  const pickLang = () =>
    openSheet({
      title: t.chooseLang,
      body: <LangList onPick={(l) => { setLang(l); closeSheet() }} current={lang} />,
    })
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex h-14 max-w-[480px] items-center gap-3 px-4">
        <Link to="/" aria-label={t.home} className="-ml-2 flex h-12 items-center rounded-xl px-2 font-display text-[22px] font-extrabold tracking-tight">
          RELAY
        </Link>
        <span className="rounded-full bg-sand px-2.5 py-1 text-[12px] font-semibold text-ink">{t.demo}</span>
        <button onClick={pickLang} className="ml-auto flex h-12 min-w-12 items-center justify-center gap-1.5 rounded-xl px-2 text-[15px] font-semibold" aria-label={`${t.langLabel} ${langShort[lang]}`}>
          <Languages size={20} aria-hidden />
          <span>{langShort[lang]}</span>
        </button>
      </div>
    </header>
  )
}

export function LangList({ current, onPick, highlight }: { current: string; onPick: (l: (typeof LANGS)[number]['code']) => void; highlight?: string }) {
  const { t } = useApp()
  return (
    <>
      <ul className="grid gap-2">
        {LANGS.map((l) => (
          <li key={l.code}>
            <button
              onClick={() => onPick(l.code)}
              className={`flex h-14 w-full items-center justify-between rounded-xl border px-4 text-left text-[17px] ${
                current === l.code ? 'border-relay bg-relay-soft font-semibold' : highlight === l.code ? 'border-gap bg-white' : 'border-line bg-white'
              }`}
            >
              <span>{l.native}</span>
              <span className="flex items-center gap-2 text-[14px] text-ink-2">
                {l.label}
                {current === l.code && <Check size={18} className="text-relay" aria-hidden />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-ink-2">{t.demoTranslations}</p>
    </>
  )
}

export function Sheet() {
  const { sheet, closeSheet, t } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!sheet) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeSheet()
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [sheet, closeSheet])
  if (!sheet) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label={t.close} onClick={closeSheet} className="anim-fade absolute inset-0 bg-ink/40" />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={sheet.title}
        className="anim-sheet relative max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[20px] bg-paper px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] outline-none">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden />
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="pt-2 text-[22px] leading-tight font-bold">{sheet.title}</h2>
          <button onClick={closeSheet} aria-label={t.close} className="-mr-2 grid size-12 shrink-0 place-items-center rounded-xl"><X size={22} aria-hidden /></button>
        </div>
        {sheet.body}
      </div>
    </div>
  )
}

export function Toast() {
  const { toast } = useApp()
  if (!toast) return null
  return (
    <div role="status" className="anim-fade fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[90vw] rounded-xl bg-ink px-4 py-3 text-[15px] font-medium text-white">
      {toast}
    </div>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'relay' | 'ghost'; full?: boolean }
export function Button({ variant = 'primary', full, className = '', ...p }: BtnProps) {
  const v = {
    primary: 'bg-ink text-white disabled:bg-line disabled:text-ink-2',
    relay: 'bg-relay text-white disabled:bg-line disabled:text-ink-2',
    ghost: 'border border-line bg-white text-ink',
  }[variant]
  return <button {...p} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-[16px] font-semibold transition-colors active:opacity-80 ${v} ${full ? 'w-full' : ''} ${className}`} />
}

export function Chip({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={on}
      className={`inline-flex h-12 shrink-0 items-center rounded-full border px-4 text-[15px] font-medium transition-colors ${on ? 'border-relay bg-relay text-white' : 'border-line bg-white text-ink'}`}>
      {children}
    </button>
  )
}

export const Tag = ({ children, tone = 'sand' }: { children: ReactNode; tone?: 'sand' | 'relay' | 'gap' | 'ink' }) => {
  const c = { sand: 'bg-sand text-ink', relay: 'bg-relay-soft text-relay-ink', gap: 'bg-gap-soft text-gap-ink', ink: 'bg-ink text-white' }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-semibold ${c}`}>{children}</span>
}

export const Avatar = ({ initials, size = 48 }: { initials: string; size?: number }) => (
  <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-sand font-display font-bold text-ink" style={{ width: size, height: size, fontSize: size * 0.36 }}>
    {initials}
  </span>
)
