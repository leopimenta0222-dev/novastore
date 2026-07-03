import { Link } from 'react-router-dom'
import { Container } from './ui'
import { useLang } from '../context/LangProvider'
import { categoryLabel } from '../lib/translations'

export default function Footer() {
  const { lang, t } = useLang()
  return (
    <footer className="mt-20 border-t border-[var(--color-line)] bg-[var(--color-ink)]">
      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="font-[Archivo] text-xl font-black uppercase italic">PISADA</span>
          <p className="mt-3 max-w-xs text-sm text-[var(--color-muted)]">{t('footer.tagline')}</p>
        </div>
        <FooterCol title={t('footer.store')} links={[[t('nav.allSneakers'), '/produtos'], [categoryLabel(lang, 'Corrida'), '/produtos?categoria=Corrida'], [categoryLabel(lang, 'Casual'), '/produtos?categoria=Casual'], [categoryLabel(lang, 'Basquete'), '/produtos?categoria=Basquete']]} />
        <FooterCol title={t('footer.help')} links={[[t('footer.returns'), '/produtos'], [t('footer.shippingDelivery'), '/produtos'], [t('footer.contact'), '/produtos']]} />
        <div>
          <h4 className="mb-3 font-[Archivo] text-sm font-bold uppercase tracking-wide text-[var(--color-faint)]">{t('footer.payWith')}</h4>
          <p className="text-sm text-[var(--color-muted)]">{t('footer.payText')}</p>
        </div>
      </Container>
      <div className="border-t border-[var(--color-line)]">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-[var(--color-faint)] sm:flex-row">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
          <Link to="/painel/login" className="hover:text-[var(--color-muted)]">{t('footer.ownerArea')}</Link>
        </Container>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="mb-3 font-[Archivo] text-sm font-bold uppercase tracking-wide text-[var(--color-faint)]">{title}</h4>
      <ul className="space-y-2">
        {links.map(([label, to]) => (
          <li key={label}><Link to={to} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">{label}</Link></li>
        ))}
      </ul>
    </div>
  )
}
