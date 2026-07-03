import { useMemo } from 'react'
import { startOfDay, subDays, format, parseISO } from 'date-fns'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { TrendingUp, ShoppingBag, Receipt, Package } from 'lucide-react'
import { Card, Badge, Loading } from '../../components/ui'
import { useOrders } from '../../hooks/data'
import { useLang } from '../../context/LangProvider'
import { statusLabel } from '../../lib/translations'
import { revenueTotal, ordersCount, avgTicket, itemsSold, revenueByDay, topProducts, statusCounts } from '../../lib/storeAnalytics'
import { formatBRL } from '../../lib/format'

export default function Overview() {
  const { lang, t } = useLang()
  const { data: orders, isLoading } = useOrders()

  const m = useMemo(() => {
    const to = new Date()
    const from = startOfDay(subDays(to, 29))
    return {
      receita: revenueTotal(orders),
      pedidos: ordersCount(orders),
      ticket: avgTicket(orders),
      itens: itemsSold(orders),
      serie: revenueByDay(orders, from, to).map((d) => ({ label: format(parseISO(d.date), 'dd/MM'), total: d.total })),
      top: topProducts(orders, 6),
      status: statusCounts(orders),
    }
  }, [orders])

  if (isLoading) return <Loading />

  return (
    <div>
      <h1 className="mb-1 font-[Archivo] text-3xl font-bold uppercase sm:text-4xl">{t('overview.title')}</h1>
      <p className="mb-6 text-sm text-[var(--color-muted)]">{t('overview.subtitle')}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={TrendingUp} label={t('overview.revenue')} value={formatBRL(m.receita)} accent />
        <Stat icon={ShoppingBag} label={t('overview.paidOrders')} value={m.pedidos} />
        <Stat icon={Receipt} label={t('overview.avgTicket')} value={formatBRL(m.ticket)} />
        <Stat icon={Package} label={t('overview.itemsSold')} value={m.itens} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <h3 className="mb-4 font-[Archivo] font-bold uppercase">{t('overview.sales30')}</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={m.serie} margin={{ left: -8, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff5a1f" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#ff5a1f" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-faint)' }} interval={4} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-faint)' }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => `R$${v}`} />
              <Tooltip content={<ChartTip />} cursor={{ stroke: '#ff5a1f', strokeOpacity: 0.3 }} />
              <Area type="monotone" dataKey="total" name={t('overview.sales')} stroke="#ff5a1f" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-3 font-[Archivo] font-bold uppercase">{t('overview.topProducts')}</h3>
            <ul className="space-y-2.5">
              {m.top.map((p, i) => (
                <li key={p.nome} className="flex items-center gap-3 text-sm">
                  <span className="tnum w-4 text-center text-xs font-bold text-[var(--color-faint)]">{i + 1}</span>
                  <span className="flex-1 truncate">{p.nome}</span>
                  <span className="tnum font-medium">{formatBRL(p.receita)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 font-[Archivo] font-bold uppercase">{t('overview.ordersByStatus')}</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(m.status).map(([s, n]) => n > 0 && <Badge key={s} tone={s}>{statusLabel(lang, s)}: {n}</Badge>)}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, accent }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-[var(--color-faint)]">{label}</span>
        <Icon className="h-4 w-4 text-[var(--color-accent)]" />
      </div>
      <div className={`tnum mt-3 font-[Archivo] text-3xl font-bold ${accent ? 'text-[var(--color-accent)]' : ''}`}>{value}</div>
    </Card>
  )
}

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-xs shadow-lg">
      <div className="mb-1 font-medium">{label}</div>
      <div className="tnum text-[var(--color-accent)]">{formatBRL(payload[0].value)}</div>
    </div>
  )
}
