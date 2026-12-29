import { useLangStore } from '@/stores/lang'

// Text in the language picked with the switcher: tr('Save', 'រក្សាទុក').
// Also takes a stored pair, tr(['Save', 'រក្សាទុក']), so a message already on
// screen changes language too; a plain string comes back unchanged.
export const tr = (en, km) => {
  if (Array.isArray(en)) return tr(...en)
  return useLangStore().isKhmer ? (km ?? en) : en
}

// Chrome has no Khmer date names ('km-KH' silently falls back to English), so they are filled in here.
const KM_NAMES = {
  jan: 'មករា', feb: 'កុម្ភៈ', mar: 'មីនា', apr: 'មេសា', may: 'ឧសភា', jun: 'មិថុនា',
  jul: 'កក្កដា', aug: 'សីហា', sep: 'កញ្ញា', oct: 'តុលា', nov: 'វិច្ឆិកា', dec: 'ធ្នូ',
  mon: 'ច័ន្ទ', tue: 'អង្គារ', wed: 'ពុធ', thu: 'ព្រហស្បតិ៍', fri: 'សុក្រ', sat: 'សៅរ៍', sun: 'អាទិត្យ',
}
export const dateText = (value, options) => {
  const text = new Date(value).toLocaleString('en-GB', options)
  if (!useLangStore().isKhmer) return text
  return text.replace(/ at /, ' ').replace(/[A-Za-z]+/g, word => KM_NAMES[word.slice(0, 3).toLowerCase()] || word)
}
export const dateTime = value => dateText(value, { dateStyle: 'medium', timeStyle: 'short' })
export const dateOnly = value => dateText(value, { dateStyle: 'medium' })

const KM_UNITS = { second: 'វិនាទី', minute: 'នាទី', hour: 'ម៉ោង', day: 'ថ្ងៃ' }
export const timeAgo = (count, unit) => (useLangStore().isKhmer
  ? (count ? `${count} ${KM_UNITS[unit]}មុន` : 'អម្បាញ់មិញ')
  : new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-count, unit))
