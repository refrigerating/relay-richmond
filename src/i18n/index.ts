import en, { type Dict } from './en'
import type { Lang } from '../data'

export type { Dict }
export { en }
// English ships in the main bundle; other languages load on demand (and are precached by the SW).
export const loaders: Record<Exclude<Lang, 'en'>, () => Promise<{ default: Dict }>> = {
  'zh-Hant': () => import('./zh-Hant'),
  'zh-Hans': () => import('./zh-Hans'),
  pa: () => import('./pa'),
  tl: () => import('./tl'),
}
export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'zh-Hant', label: 'Traditional Chinese', native: '繁體中文' },
  { code: 'zh-Hans', label: 'Simplified Chinese', native: '简体中文' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'tl', label: 'Tagalog', native: 'Tagalog' },
]
export const langShort: Record<Lang, string> = { en: 'EN', 'zh-Hant': '繁', 'zh-Hans': '简', pa: 'ਪੰ', tl: 'TL' }
