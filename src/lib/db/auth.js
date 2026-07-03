import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

export async function signIn(email, password) {
  if (!isSupabaseConfigured) return demo.signIn(email, password)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw Object.assign(new Error('E-mail ou senha inválidos.'), { code: 'err.invalidCredentials' })
  return data.session
}

export async function signOut() {
  if (!isSupabaseConfigured) return demo.signOut()
  await supabase.auth.signOut()
}

export async function getSession() {
  if (!isSupabaseConfigured) return demo.getSession()
  const { data } = await supabase.auth.getSession()
  const session = data.session
  if (!session) return null
  // O painel é só do dono: a sessão só vale aqui se o papel for 'owner'.
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single()
  return profile?.role === 'owner' ? session : null
}

export function onAuthChange(callback) {
  if (!isSupabaseConfigured) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_e, session) => callback(session))
  return () => data.subscription.unsubscribe()
}
