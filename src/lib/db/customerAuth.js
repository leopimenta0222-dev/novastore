import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

const fromUser = (u) => (u ? { id: u.id, email: u.email, nome: u.user_metadata?.nome ?? '' } : null)

export async function customerSignUp({ nome, email, senha }) {
  if (!isSupabaseConfigured) return demo.customerSignUp({ nome, email, senha })
  const { data, error } = await supabase.auth.signUp({ email, password: senha, options: { data: { nome } } })
  if (error) throw new Error(error.message)
  return data.user ? { id: data.user.id, email, nome } : null
}

export async function customerSignIn(email, senha) {
  if (!isSupabaseConfigured) return demo.customerSignIn(email, senha)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw Object.assign(new Error('E-mail ou senha inválidos.'), { code: 'err.invalidCredentials' })
  return fromUser(data.user)
}

export async function customerSignOut() {
  if (!isSupabaseConfigured) return demo.customerSignOut()
  await supabase.auth.signOut()
}

export async function getCustomer() {
  if (!isSupabaseConfigured) return demo.getCustomer()
  const { data } = await supabase.auth.getUser()
  return fromUser(data.user)
}
