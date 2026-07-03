import { Link } from 'react-router-dom'
import { Button } from '../components/ui'
import { useLang } from '../context/LangProvider'

export default function NotFound() {
  const { t } = useLang()
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-[Archivo] text-sm font-bold uppercase tracking-[0.3em] text-[var(--color-accent)]">{t('notfound.error')}</p>
      <h1 className="mt-3 font-[Archivo] text-6xl font-black uppercase italic sm:text-7xl">{t('notfound.title')}</h1>
      <p className="mt-2 text-[var(--color-muted)]">{t('notfound.text')}</p>
      <Button as={Link} to="/" className="mt-8">{t('notfound.back')}</Button>
    </main>
  )
}
