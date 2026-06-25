import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-[Archivo] text-sm font-bold uppercase tracking-[0.3em] text-[var(--color-accent)]">Erro 404</p>
      <h1 className="mt-3 font-[Archivo] text-6xl font-black uppercase italic sm:text-7xl">Saiu de linha</h1>
      <p className="mt-2 text-[var(--color-muted)]">Essa página não existe ou foi movida.</p>
      <Button as={Link} to="/" className="mt-8">Voltar à loja</Button>
    </main>
  )
}
