import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

export async function listReviews(productId) {
  if (!isSupabaseConfigured) return demo.listReviews(productId)
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .order('criado_em', { ascending: false })
  if (error) throw error
  return data
}

export async function createReview(review) {
  if (!isSupabaseConfigured) return demo.createReview(review)
  const { data, error } = await supabase.from('reviews').insert(review).select().single()
  if (error) throw error
  return data
}
