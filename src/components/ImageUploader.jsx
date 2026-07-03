import { useState } from 'react'
import { Upload, X, Plus } from 'lucide-react'
import { Button, Input } from './ui'
import { isSupabaseConfigured } from '../lib/supabase'
import { uploadImagem } from '../lib/db/products'
import { useLang } from '../context/LangProvider'

export default function ImageUploader({ value = [], onChange }) {
  const { t } = useLang()
  const [url, setUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const addUrl = () => {
    const u = url.trim()
    if (u) { onChange([...value, u]); setUrl('') }
  }
  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null); setUploading(true)
    try {
      const u = await uploadImagem(file)
      onChange([...value, u])
    } catch (err) {
      setError(err?.message || t('uploader.uploadError'))
    } finally {
      setUploading(false); e.target.value = ''
    }
  }
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i))

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {value.map((src, i) => (
            <div key={i} className="relative h-20 w-20 overflow-hidden rounded-lg border border-[var(--color-line)]">
              <img src={src} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => remove(i)} className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"><X className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t('uploader.urlPlaceholder')} className="h-10"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl() } }} />
        <Button type="button" variant="subtle" onClick={addUrl}><Plus className="h-4 w-4" /></Button>
      </div>

      {isSupabaseConfigured && (
        <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--color-line)] py-3 text-sm text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]">
          <Upload className="h-4 w-4" /> {uploading ? t('uploader.uploading') : t('uploader.uploadFile')}
          <input type="file" accept="image/*" onChange={onFile} className="hidden" disabled={uploading} />
        </label>
      )}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
