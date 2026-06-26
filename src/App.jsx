import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import StoreLayout from './layouts/StoreLayout'
import OwnerLayout from './components/OwnerLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/store/Home'
import Catalog from './pages/store/Catalog'
import Product from './pages/store/Product'
import Favorites from './pages/store/Favorites'
import Cart from './pages/store/Cart'
import Checkout from './pages/store/Checkout'
import OrderConfirmed from './pages/store/OrderConfirmed'
import CustomerLogin from './pages/store/CustomerLogin'
import Account from './pages/store/Account'
import Login from './pages/owner/Login'
import Overview from './pages/owner/Overview'
import Orders from './pages/owner/Orders'
import OwnerProducts from './pages/owner/Products'
import NotFound from './pages/NotFound'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo({ top: 0 }), [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/produtos" element={<Catalog />} />
          <Route path="/produto/:id" element={<Product />} />
          <Route path="/favoritos" element={<Favorites />} />
          <Route path="/carrinho" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pedido-confirmado" element={<OrderConfirmed />} />
          <Route path="/entrar" element={<CustomerLogin />} />
          <Route path="/conta" element={<Account />} />
        </Route>

        <Route path="/painel/login" element={<Login />} />
        <Route element={<ProtectedRoute><OwnerLayout /></ProtectedRoute>}>
          <Route path="/painel" element={<Overview />} />
          <Route path="/painel/pedidos" element={<Orders />} />
          <Route path="/painel/produtos" element={<OwnerProducts />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
