import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

// Retorna { codigo, desconto_pct } se válido, ou null.
export async function validateCoupon(codigo) {
  if (!isSupabaseConfigured) return demo.validateCoupon(codigo)
  const { data, error } = await supabase.rpc('apply_coupon', { p_codigo: codigo })
  if (error) throw error
  return data?.[0] ?? null
}
