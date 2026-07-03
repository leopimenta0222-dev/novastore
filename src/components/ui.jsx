import { Loader2 } from 'lucide-react'
import { TRANSLATIONS } from '../lib/translations'

export const cx = (...parts) => parts.filter(Boolean).join(' ')

// Reads the persisted language directly (default label for <Loading/>), so the
// shared Loading component works even outside places that already hold useLang().
const currentLoadingLabel = () => {
  try {
    const l = localStorage.getItem('novastore.lang') === 'en' ? 'en' : 'pt'
    return TRANSLATIONS[l]['ui.loading']
  } catch {
    return TRANSLATIONS.pt['ui.loading']
  }
}

export function Container({ className, children }) {
  return <div className={cx('mx-auto w-full max-w-7xl px-5 sm:px-8', className)}>{children}</div>
}

const BTN_VARIANTS = {
  solid: 'bg-[var(--color-accent)] text-white font-semibold hover:brightness-110 shadow-[0_8px_30px_-12px_var(--color-accent)]',
  outline: 'border border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10',
  ghost: 'text-[var(--color-text)] hover:bg-[var(--color-surface-2)]',
  subtle: 'bg-[var(--color-surface-2)] text-[var(--color-text)] border border-[var(--color-line)] hover:brightness-125',
  danger: 'border border-red-500/40 text-red-400 hover:bg-red-500/10',
}
const BTN_SIZES = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-sm', lg: 'h-13 px-8 text-base' }

export function Button({ as: Tag = 'button', variant = 'solid', size = 'md', loading = false, className, children, disabled, ...props }) {
  return (
    <Tag
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-150 active:scale-[.98]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-ink)]',
        'disabled:pointer-events-none disabled:opacity-50',
        BTN_VARIANTS[variant], BTN_SIZES[size], className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Tag>
  )
}

export function Card({ className, children, ...props }) {
  return <div className={cx('rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)]', className)} {...props}>{children}</div>
}

const BADGE = {
  accent: 'bg-[var(--color-accent)]/15 text-[var(--color-accent)]',
  promo: 'bg-[var(--color-accent)] text-white',
  ok: 'bg-emerald-500/15 text-emerald-400',
  pago: 'bg-emerald-500/15 text-emerald-400',
  pendente: 'bg-amber-500/15 text-amber-400',
  enviado: 'bg-sky-500/15 text-sky-400',
  cancelado: 'bg-red-500/15 text-red-400',
  neutral: 'bg-[var(--color-surface-2)] text-[var(--color-muted)]',
}
export function Badge({ tone = 'neutral', children, className }) {
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', BADGE[tone] || BADGE.neutral, className)}>{children}</span>
}

export const Spinner = ({ className }) => <Loader2 className={cx('h-5 w-5 animate-spin text-[var(--color-accent)]', className)} />
export function Loading({ label }) {
  return <div className="flex flex-col items-center justify-center gap-3 py-16 text-[var(--color-muted)]"><Spinner className="h-7 w-7" /><span className="text-sm">{label ?? currentLoadingLabel()}</span></div>
}
export const Skeleton = ({ className }) => <div className={cx('animate-pulse rounded-lg bg-[var(--color-surface-2)]', className)} />

const FIELD = 'w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink)] px-4 text-[var(--color-text)] placeholder:text-[var(--color-faint)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]'
export const Input = ({ className, ...props }) => <input className={cx(FIELD, 'h-12', className)} {...props} />
export const Textarea = ({ className, ...props }) => <textarea className={cx(FIELD, 'min-h-[90px] py-3', className)} {...props} />
export const Select = ({ className, children, ...props }) => <select className={cx(FIELD, 'h-12', className)} {...props}>{children}</select>

export function Field({ label, error, hint, children, className }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-[var(--color-faint)]">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  )
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--color-line)] py-16 text-center">
      {Icon && <Icon className="h-9 w-9 text-[var(--color-faint)]" />}
      {title && <p className="font-semibold">{title}</p>}
      {text && <p className="max-w-xs text-sm text-[var(--color-muted)]">{text}</p>}
      {action}
    </div>
  )
}
