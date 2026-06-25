import { Star } from 'lucide-react'
import { cx } from './ui'

export default function Stars({ value = 0, size = 14, interactive = false, onChange, className }) {
  return (
    <div className={cx('flex items-center gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value)
        const star = (
          <Star
            style={{ width: size, height: size }}
            className={filled ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-[var(--color-faint)]'}
          />
        )
        return interactive ? (
          <button key={n} type="button" onClick={() => onChange?.(n)} className="transition-transform hover:scale-110">
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        )
      })}
    </div>
  )
}
