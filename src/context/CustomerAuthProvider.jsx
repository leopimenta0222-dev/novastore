import { createContext, useContext, useEffect, useState } from 'react'
import * as customerAuth from '../lib/db/customerAuth'

const CustomerAuthContext = createContext(null)

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    customerAuth.getCustomer().then((c) => {
      if (active) { setCustomer(c); setLoading(false) }
    })
    return () => { active = false }
  }, [])

  const value = {
    customer,
    loading,
    signUp: async (data) => { const c = await customerAuth.customerSignUp(data); setCustomer(c); return c },
    signIn: async (email, senha) => { const c = await customerAuth.customerSignIn(email, senha); setCustomer(c); return c },
    signOut: async () => { await customerAuth.customerSignOut(); setCustomer(null) },
  }
  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>
}

export const useCustomer = () => useContext(CustomerAuthContext)
