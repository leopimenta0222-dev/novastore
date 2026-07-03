import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Package, Star } from 'lucide-react'
import { Button, Card, Field, Input, Textarea, Loading, Badge, EmptyState, cx } from '../../components/ui'
import Modal from '../../components/Modal'
import ImageUploader from '../../components/ImageUploader'
import { useProducts, useProductMutations } from '../../hooks/data'
import { useToast } from '../../context/ToastProvider'
import { useLang } from '../../context/LangProvider'
import { categoryLabel } from '../../lib/translations'
import { formatBRL } from '../../lib/format'

const EMPTY = { nome: '', descricao: '', preco: 0, preco_promo: '', categoria: 'Casual', estoque: 0, tamanhos: '', cores: '', imagens: [], destaque: false, ativo: true }

export default function Products() {
  const { lang, t } = useLang()
  const { data: products, isLoading } = useProducts({ activeOnly: false })
  const { create, update, remove } = useProductMutations()
  const toast = useToast()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const onSubmit = async (form) => {
    const payload = {
      nome: form.nome.trim(), descricao: form.descricao.trim(),
      preco: Number(form.preco), preco_promo: form.preco_promo === '' ? null : Number(form.preco_promo),
      categoria: form.categoria.trim() || 'Geral', estoque: Number(form.estoque),
      tamanhos: splitList(form.tamanhos), cores: splitList(form.cores),
      imagens: form.imagens, destaque: form.destaque, ativo: form.ativo,
    }
    try {
      if (editing?.id) await update.mutateAsync({ id: editing.id, patch: payload })
      else await create.mutateAsync(payload)
      toast.show(editing?.id ? t('products.updated') : t('products.created'))
      setEditing(null)
    } catch (e) {
      toast.show(e?.message || t('products.saveError'), 'error')
    }
  }

  if (isLoading) return <Loading />

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-[Archivo] text-3xl font-bold uppercase sm:text-4xl">{t('products.title')}</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">{t('products.subtitle')}</p>
        </div>
        <Button onClick={() => setEditing(EMPTY)}><Plus className="h-4 w-4" /> {t('products.new')}</Button>
      </div>

      {products?.length === 0 ? (
        <EmptyState icon={Package} title={t('products.emptyTitle')} text={t('products.emptyText')} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products?.map((p) => (
            <Card key={p.id} className={cx('flex gap-4 p-4', !p.ativo && 'opacity-55')}>
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface-2)]">
                {p.imagens?.[0] && <img src={p.imagens[0]} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-semibold">{p.nome}</h3>
                  {p.destaque && <Star className="h-4 w-4 shrink-0 fill-[var(--color-accent)] text-[var(--color-accent)]" />}
                </div>
                <div className="text-xs text-[var(--color-muted)]">{categoryLabel(lang, p.categoria)} · {p.estoque} {t('products.units')}</div>
                <div className="mt-1 tnum font-[Archivo] font-bold">{formatBRL(p.preco_promo || p.preco)}</div>
                <div className="mt-2 flex gap-1.5">
                  <button onClick={() => setEditing(p)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] text-[var(--color-muted)] hover:text-[var(--color-text)]"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setDeleting(p)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] text-[var(--color-muted)] hover:border-red-500/40 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ProductFormModal editing={editing} onClose={() => setEditing(null)} onSubmit={onSubmit} saving={create.isPending || update.isPending} />

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title={t('products.deleteTitle')}
        footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>{t('products.cancel')}</Button>
          <Button variant="danger" loading={remove.isPending} onClick={async () => { try { await remove.mutateAsync(deleting.id); toast.show(t('products.deleted')) } catch (e) { toast.show(e?.message || t('products.genericError'), 'error') } setDeleting(null) }}>{t('products.delete')}</Button></>}>
        <p className="text-sm text-[var(--color-muted)]">{t('products.confirmDeletePre')}<strong className="text-[var(--color-text)]">{deleting?.nome}</strong>{t('products.confirmDeletePost')}</p>
      </Modal>
    </div>
  )
}

const splitList = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean)
const joinList = (a) => (Array.isArray(a) ? a.join(', ') : '')

function ProductFormModal({ editing, onClose, onSubmit, saving }) {
  const { t } = useLang()
  const [form, setForm] = useState(EMPTY)
  useEffect(() => {
    if (editing) setForm({ ...EMPTY, ...editing, preco_promo: editing.preco_promo ?? '', tamanhos: joinList(editing.tamanhos), cores: joinList(editing.cores), imagens: editing.imagens ?? [] })
  }, [editing])
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Modal open={Boolean(editing)} onClose={onClose} title={editing?.id ? t('products.editTitle') : t('products.newTitle')}
      footer={<><Button variant="ghost" onClick={onClose}>{t('products.cancel')}</Button><Button loading={saving} onClick={() => onSubmit(form)} disabled={!form.nome.trim()}>{t('products.save')}</Button></>}>
      <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
        <Field label={t('products.name')}><Input value={form.nome} onChange={set('nome')} placeholder={t('products.namePlaceholder')} /></Field>
        <Field label={t('products.description')}><Textarea value={form.descricao} onChange={set('descricao')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('products.price')}><Input type="number" step="0.01" value={form.preco} onChange={set('preco')} /></Field>
          <Field label={t('products.promo')} hint={t('products.optional')}><Input type="number" step="0.01" value={form.preco_promo} onChange={set('preco_promo')} /></Field>
          <Field label={t('products.category')}><Input value={form.categoria} onChange={set('categoria')} list="cats" /></Field>
          <Field label={t('products.stock')}><Input type="number" value={form.estoque} onChange={set('estoque')} /></Field>
        </div>
        <datalist id="cats"><option value="Corrida" /><option value="Casual" /><option value="Basquete" /><option value="Skate" /></datalist>
        <Field label={t('products.sizes')} hint={t('products.sizesHint')}><Input value={form.tamanhos} onChange={set('tamanhos')} placeholder={t('products.sizesPlaceholder')} /></Field>
        <Field label={t('products.colors')} hint={t('products.colorsHint')}><Input value={form.cores} onChange={set('cores')} placeholder={t('products.colorsPlaceholder')} /></Field>
        <Field label={t('products.images')}><ImageUploader value={form.imagens} onChange={(imagens) => setForm((f) => ({ ...f, imagens }))} /></Field>
        <div className="flex gap-5">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.destaque} onChange={(e) => setForm((f) => ({ ...f, destaque: e.target.checked }))} className="h-4 w-4 accent-[var(--color-accent)]" /> {t('products.featured')}</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.ativo} onChange={(e) => setForm((f) => ({ ...f, ativo: e.target.checked }))} className="h-4 w-4 accent-[var(--color-accent)]" /> {t('products.active')}</label>
        </div>
      </div>
    </Modal>
  )
}
