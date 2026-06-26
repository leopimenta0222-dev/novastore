import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, Tag, X, ArrowRight } from 'lucide-react'
import { Container, Button, Card, Input, EmptyState, cx } from '../../components/ui'
import { useCart } from '../../context/CartProvider'
import { useToast } from '../../context/ToastProvider'
import { validateCoupon } from '../../lib/db/coupons'
import { cartKey } from '../../lib/pricing'
import { formatBRL } from '../../lib/format'

export default function Cart() {
  const { items, setQty, remove, subtotal, desconto, total, coupon, setCoupon, cep, setFreteCep, shipping, frete } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState('')
  const [checking, setChecking] = useState(false)

  const aplicarCupom = async (e) => {
    e.preventDefault()
    setChecking(true)
    try {
      const c = await validateCoupon(codigo)
      if (c) { setCoupon(c); toast.show(`Cupom ${c.codigo} aplicado!`) ; setCodigo('') }
      else toast.show('Cupom inválido ou expirado.', 'error')
    } catch {
      toast.show('Não foi possível validar o cupom.', 'error')
    } finally {
      setChecking(false)
    }
  }

  if (items.length === 0) {
    return (
      <Container className="py-12">
        <h1 className="mb-6 font-[Archivo] text-4xl font-bold uppercase">Sacola</h1>
        <EmptyState icon={ShoppingBag} title="Sua sacola está vazia" text="Bora encontrar o par perfeito."
          action={<Button as={Link} to="/produtos" className="mt-2">Ver tênis</Button>} />
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <h1 className="mb-6 font-[Archivo] text-4xl font-bold uppercase">Sacola</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Itens */}
        <Card className="divide-y divide-[var(--color-line)]">
          {items.map((i) => {
            const key = cartKey(i)
            return (
              <div key={key} className="flex gap-4 p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--color-surface-2)]">
                  {i.imagem && <img src={i.imagem} alt={i.nome} className="h-full w-full object-cover" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{i.nome}</h3>
                      <p className="text-xs text-[var(--color-muted)]">
                        {[i.tamanho && `Tam ${i.tamanho}`, i.cor].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <button onClick={() => remove(key)} className="text-[var(--color-faint)] hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 rounded-lg border border-[var(--color-line)] p-0.5">
                      <button onClick={() => setQty(key, i.qtd - 1)} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--color-surface-2)]"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="tnum w-7 text-center text-sm">{i.qtd}</span>
                      <button onClick={() => setQty(key, i.qtd + 1)} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--color-surface-2)]"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <span className="tnum font-semibold">{formatBRL(i.precoUnit * i.qtd)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </Card>

        {/* Resumo */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-[Archivo] font-bold uppercase">Cupom</h3>
            {coupon ? (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 px-3 py-2">
                <span className="flex items-center gap-2 text-sm text-[var(--color-accent)]"><Tag className="h-4 w-4" /> {coupon.codigo} (-{coupon.desconto_pct}%)</span>
                <button onClick={() => setCoupon(null)} className="text-[var(--color-muted)] hover:text-[var(--color-text)]"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <form onSubmit={aplicarCupom} className="mt-3 flex gap-2">
                <Input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="PISADA10" className="h-11 uppercase" />
                <Button type="submit" variant="subtle" loading={checking}>Aplicar</Button>
              </form>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="font-[Archivo] font-bold uppercase">Frete</h3>
            <div className="mt-3 flex gap-2">
              <Input value={cep} onChange={(e) => setFreteCep(e.target.value)} placeholder="Seu CEP" inputMode="numeric" className="h-11" maxLength={9} />
            </div>
            {cep && shipping && (
              <p className="mt-2 text-xs text-[var(--color-muted)]">
                {shipping.regiao} · {frete === 0 ? 'frete grátis' : `${formatBRL(frete)}`} · até {shipping.prazo} dias úteis
              </p>
            )}
            {cep && !shipping && <p className="mt-2 text-xs text-[var(--color-faint)]">Digite um CEP válido (8 dígitos).</p>}
          </Card>

          <Card className="p-5">
            <h3 className="mb-4 font-[Archivo] font-bold uppercase">Resumo</h3>
            <dl className="space-y-2.5 text-sm">
              <Row label="Subtotal" value={formatBRL(subtotal)} />
              {desconto > 0 && <Row label="Desconto" value={`- ${formatBRL(desconto)}`} accent />}
              <Row label="Frete" value={!cep || !shipping ? '—' : frete === 0 ? 'Grátis' : formatBRL(frete)} />
            </dl>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--color-line)] pt-4">
              <span className="font-semibold">Total</span>
              <span className="tnum font-[Archivo] text-2xl font-bold text-[var(--color-accent)]">{formatBRL(total)}</span>
            </div>
            <Button className="mt-5 w-full" size="lg" onClick={() => navigate('/checkout')}>
              Finalizar compra <ArrowRight className="h-4 w-4" />
            </Button>
          </Card>
        </div>
      </div>
    </Container>
  )
}

function Row({ label, value, accent }) {
  return (
    <div className="flex justify-between">
      <dt className="text-[var(--color-muted)]">{label}</dt>
      <dd className={cx('tnum font-medium', accent && 'text-[var(--color-accent)]')}>{value}</dd>
    </div>
  )
}
