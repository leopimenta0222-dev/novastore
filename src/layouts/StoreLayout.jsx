import { Outlet } from 'react-router-dom'
import StoreHeader from '../components/StoreHeader'
import Footer from '../components/Footer'

export default function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
