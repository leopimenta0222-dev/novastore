import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

export async function listProducts({ categoria, busca, destaque, activeOnly = true } = {}) {
  if (!isSupabaseConfigured) return demo.listProducts({ categoria, busca, destaque, activeOnly })
  let q = supabase.from('products').select('*, reviews(nota)').order('created_at', { ascending: false })
  if (activeOnly) q = q.eq('ativo', true)
  if (destaque) q = q.eq('destaque', true)
  if (categoria && categoria !== 'todos') q = q.eq('categoria', categoria)
  if (busca?.trim()) q = q.or(`nome.ilike.%${busca}%,categoria.ilike.%${busca}%`)
  const { data, error } = await q
  if (error) throw error
  return data
}

export async function getProduct(id) {
  if (!isSupabaseConfigured) return demo.getProduct(id)
  const { data, error } = await supabase.from('products').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createProduct(data) {
  if (!isSupabaseConfigured) return demo.createProduct(data)
  const { data: row, error } = await supabase.from('products').insert(data).select().single()
  if (error) throw error
  return row
}

export async function updateProduct(id, patch) {
  if (!isSupabaseConfigured) return demo.updateProduct(id, patch)
  const { data, error } = await supabase.from('products').update(patch).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteProduct(id) {
  if (!isSupabaseConfigured) return demo.deleteProduct(id)
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

// Upload de imagem para o Storage (bucket público "produtos"). Retorna a URL pública.
export async function uploadImagem(file) {
  if (!isSupabaseConfigured) throw new Error('Upload indisponível no modo demo — cole uma URL.')
  const ext = file.name.split('.').pop()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { error } = await supabase.storage.from('produtos').upload(path, file, { upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('produtos').getPublicUrl(path)
  return data.publicUrl
}
