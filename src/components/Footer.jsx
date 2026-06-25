import { Link } from 'react-router-dom'
import { Container } from './ui'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--color-line)] bg-[var(--color-ink)]">
      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="font-[Archivo] text-xl font-black uppercase italic">PISADA</span>
          <p className="mt-3 max-w-xs text-sm text-[var(--color-muted)]">Tênis & streetwear com os drops mais quentes. Entrega pra todo o Brasil.</p>
        </div>
        <FooterCol title="Loja" links={[['Todos os tênis', '/produtos'], ['Corrida', '/produtos?categoria=Corrida'], ['Casual', '/produtos?categoria=Casual'], ['Basquete', '/produtos?categoria=Basquete']]} />
        <FooterCol title="Ajuda" links={[['Trocas e devoluções', '/produtos'], ['Frete e entrega', '/produtos'], ['Fale conosco', '/produtos']]} />
        <div>
          <h4 className="mb-3 font-[Archivo] text-sm font-bold uppercase tracking-wide text-[var(--color-faint)]">Pague com</h4>
          <p className="text-sm text-[var(--color-muted)]">Cartão de crédito, Pix e boleto. Pagamento 100% seguro.</p>
        </div>
      </Container>
      <div className="border-t border-[var(--color-line)]">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-[var(--color-faint)] sm:flex-row">
          <span>© {new Date().getFullYear()} Pisada. Todos os direitos reservados.</span>
          <Link to="/painel/login" className="hover:text-[var(--color-muted)]">Área do lojista</Link>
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
