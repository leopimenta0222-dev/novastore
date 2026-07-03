import { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CreditCard, ChevronLeft, ShieldCheck } from 'lucide-react'
import { Container, Button, Card, Field, Input, cx } from '../../components/ui'
import { useCart } from '../../context/CartProvider'
import { useCustomer } from '../../context/CustomerAuthProvider'
import { useToast } from '../../context/ToastProvider'
import { useLang } from '../../context/LangProvider'
import { createOrder, markPaid } from '../../lib/db/orders'
import { PAYMENT_MODE } from '../../lib/payments'
import { formatBRL } from '../../lib/format'

const makeSchema = (t) => z.object({
  nome: z.string().trim().min(3, t('checkout.err.name')),
  email: z.string().trim().email(t('checkout.err.email')),
  telefone: z.string().trim().min(8, t('checkout.err.phone')),
  cep: z.string().trim().min(8, t('checkout.err.zip')),
  endereco: z.string().trim().min(5, t('checkout.err.address')),
  cidade: z.string().trim().min(2, t('checkout.err.city')),
  uf: z.string().trim().min(2, t('checkout.err.state')),
})

export default function Checkout() {
  const { items, subtotal, desconto, total, frete, cep, coupon, clear } = useCart()
  const { customer } = useCustomer()
  const toast = useToast()
  const { t } = useLang()
  const navigate = useNavigate()
  const schema = useMemo(() => makeSchema(t), [t])
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nome: customer?.nome || '', email: customer?.email || '', cep: cep || '' },
  })
  const [step, setStep] = useState('dados') // 'dados' | 'pagamento'
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)

  if (items.length === 0 && !order) {
    return <Container className="py-20 text-center"><h1 className="font-[Archivo] text-3xl font-bold uppercase">{t('checkout.emptyBag')}</h1><Button as={Link} to="/produtos" className="mt-6">{t('cart.seeSneakers')}</Button></Container>
  }

  const buildPayload = (dados) => ({
    cliente_nome: dados.nome, email: dados.email, telefone: dados.telefone,
    endereco: { cep: dados.cep, rua: dados.endereco, cidade: dados.cidade, uf: dados.uf },
    subtotal, desconto, frete, cep: dados.cep, total, cupom: coupon?.codigo ?? null,
    user_email: customer?.email ?? null,
    itens: items.map((i) => ({ product_id: i.product_id, produto_nome: i.nome, qtd: i.qtd, preco_unit: i.precoUnit, tamanho: i.tamanho, cor: i.cor })),
  })

  const onSubmitDados = async (dados) => {
    setLoading(true)
    try {
      const created = await createOrder(buildPayload(dados))
      setOrder(created)
      if (PAYMENT_MODE === 'stripe') {
        const res = await fetch('/api/create-checkout-session', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_id: created.id, origin: window.location.origin, itens: items.map((i) => ({ nome: i.nome, preco: i.precoUnit, qtd: i.qtd })) }),
        })
        const json = await res.json()
        if (json.url) { window.location.href = json.url; return }
        throw new Error(json.error || t('checkout.err.startPayment'))
      }
      setStep('pagamento')
    } catch (e) {
      toast.show(e?.message || t('checkout.err.createOrder'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const pagarSimulado = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1500)) // "processando"
    try {
      await markPaid(order.id)
      clear()
      navigate(`/pedido-confirmado?order=${order.id}`)
    } catch (e) {
      toast.show(e?.message || t('checkout.err.payment'), 'error')
      setLoading(false)
    }
  }

  return (
    <Container className="py-10">
      <Link to="/carrinho" className="mb-6 inline-flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]"><ChevronLeft className="h-4 w-4" /> {t('checkout.backToBag')}</Link>
      <h1 className="mb-6 font-[Archivo] text-4xl font-bold uppercase">{t('checkout.title')}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          {step === 'dados' ? (
            <form onSubmit={handleSubmit(onSubmitDados)} className="space-y-4">
              <Card className="space-y-4 p-5">
                <h3 className="font-[Archivo] font-bold uppercase">{t('checkout.yourData')}</h3>
                <Field label={t('checkout.fullName')} error={errors.nome?.message}><Input {...register('nome')} placeholder={t('checkout.namePlaceholder')} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('checkout.email')} error={errors.email?.message}><Input type="email" {...register('email')} placeholder="voce@email.com" /></Field>
                  <Field label={t('checkout.phone')} error={errors.telefone?.message}><Input {...register('telefone')} placeholder="(16) 99999-9999" /></Field>
                </div>
              </Card>
              <Card className="space-y-4 p-5">
                <h3 className="font-[Archivo] font-bold uppercase">{t('checkout.delivery')}</h3>
                <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                  <Field label={t('checkout.zip')} error={errors.cep?.message}><Input {...register('cep')} placeholder="14290-000" /></Field>
                  <Field label={t('checkout.address')} error={errors.endereco?.message}><Input {...register('endereco')} placeholder={t('checkout.addressPlaceholder')} /></Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                  <Field label={t('checkout.city')} error={errors.cidade?.message}><Input {...register('cidade')} placeholder={t('checkout.city')} /></Field>
                  <Field label={t('checkout.state')} error={errors.uf?.message}><Input {...register('uf')} placeholder="SP" maxLength={2} /></Field>
                </div>
              </Card>
              <Button type="submit" size="lg" loading={loading} className="w-full">{t('checkout.goToPayment')}</Button>
            </form>
          ) : (
            <PaymentSimulado total={total} loading={loading} onPay={pagarSimulado} t={t} />
          )}
        </div>

        <Card className="h-fit p-5">
          <h3 className="mb-4 font-[Archivo] font-bold uppercase">{t('checkout.yourOrder')}</h3>
          <ul className="space-y-3">
            {items.map((i, idx) => (
              <li key={idx} className="flex gap-3 text-sm">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface-2)]">{i.imagem && <img src={i.imagem} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate">{i.nome}</div>
                  <div className="text-xs text-[var(--color-muted)]">{i.qtd}× {[i.tamanho, i.cor].filter(Boolean).join(' · ')}</div>
                </div>
                <span className="tnum">{formatBRL(i.precoUnit * i.qtd)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-[var(--color-line)] pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-[var(--color-muted)]">{t('cart.subtotal')}</dt><dd className="tnum">{formatBRL(subtotal)}</dd></div>
            {desconto > 0 && <div className="flex justify-between"><dt className="text-[var(--color-muted)]">{t('cart.discount')}</dt><dd className="tnum text-[var(--color-accent)]">- {formatBRL(desconto)}</dd></div>}
            <div className="flex justify-between"><dt className="text-[var(--color-muted)]">{t('checkout.shippingWithZip', { zip: cep ? ` (${cep})` : '' })}</dt><dd className="tnum">{!cep ? '—' : frete === 0 ? t('cart.free') : formatBRL(frete)}</dd></div>
          </dl>
          <div className="mt-3 flex items-center justify-between border-t border-[var(--color-line)] pt-3">
            <span className="font-semibold">{t('cart.total')}</span>
            <span className="tnum font-[Archivo] text-xl font-bold text-[var(--color-accent)]">{formatBRL(total)}</span>
          </div>
        </Card>
      </div>
    </Container>
  )
}

function PaymentSimulado({ total, loading, onPay, t }) {
  const [num, setNum] = useState('4242 4242 4242 4242')
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-[Archivo] font-bold uppercase">{t('checkout.payment')}</h3>
        <span className="flex items-center gap-1 text-xs text-[var(--color-faint)]"><Lock className="h-3.5 w-3.5" /> {t('checkout.testEnv')}</span>
      </div>
      <div className="mt-4 space-y-4">
        <Field label={t('checkout.cardNumber')} hint={t('checkout.cardHint')}>
          <div className="relative">
            <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-faint)]" />
            <Input value={num} onChange={(e) => setNum(e.target.value)} className="pl-10" inputMode="numeric" />
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('checkout.expiry')}><Input placeholder="12/30" defaultValue="12/30" /></Field>
          <Field label={t('checkout.cvv')}><Input placeholder="123" defaultValue="123" /></Field>
        </div>
        <Button onClick={onPay} loading={loading} size="lg" className="w-full">
          {loading ? t('checkout.processing') : t('checkout.pay', { total: formatBRL(total) })}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--color-faint)]"><ShieldCheck className="h-3.5 w-3.5" /> {t('checkout.simulatedNote')}</p>
      </div>
    </Card>
  )
}
