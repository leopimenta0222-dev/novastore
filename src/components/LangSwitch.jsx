import { cx } from './ui'
import { useLang } from '../context/LangProvider'

const OPTIONS = [
  { code: 'pt', label: 'PT' },
  { code: 'en', label: 'EN' },
]

// Compact PT | EN segmented toggle. Persists via LangProvider (localStorage).
export default function LangSwitch({ className }) {
  const { lang, setLang } = useLang()
  return (
    <div
      role="group"
      aria-label="Language"
      className={cx('inline-flex items-center rounded-full border border-[var(--color-line)] p-0.5 text-xs font-bold', className)}
    >
      {OPTIONS.map(({ code, label }) => {
        const active = lang === code
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            className={cx(
              'rounded-full px-2.5 py-1 uppercase tracking-wide transition-colors',
              active
                ? 'bg-[var(--color-accent)] text-white'
                : 'text-[var(--color-muted)] hover:text-[var(--color-text)]',
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
