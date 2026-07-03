import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'
import { LangProvider } from './context/LangProvider'
import { AuthProvider } from './context/AuthProvider'
import { CustomerAuthProvider } from './context/CustomerAuthProvider'
import { CartProvider } from './context/CartProvider'
import { FavoritesProvider } from './context/FavoritesProvider'
import { ToastProvider } from './context/ToastProvider'

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 30_000 } },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LangProvider>
          <AuthProvider>
            <CustomerAuthProvider>
              <CartProvider>
                <FavoritesProvider>
                  <ToastProvider>
                    <App />
                  </ToastProvider>
                </FavoritesProvider>
              </CartProvider>
            </CustomerAuthProvider>
          </AuthProvider>
        </LangProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
