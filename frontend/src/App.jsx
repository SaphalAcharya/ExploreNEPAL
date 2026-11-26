import { useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { About, Booking, Contact, Destinations, Home, Login, MyBookings, Packages, Register, StaffDashboard, TrekDetails } from './pages'
import { TrekCatalogProvider } from './data/TrekCatalogContext'
import { AuthProvider, useAuth } from './data/AuthContext'

function RequireUser({ children, staff = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="mx-auto max-w-3xl px-5 py-20 text-center text-sm text-ink/60" role="status">Checking your account…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (staff && !user.is_staff) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('explore-nepal-wishlist') || '[]') } catch { return [] }
  })
  const location = useLocation()
  const toggleWishlist = (slug) => {
    setWishlist((current) => {
      const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]
      localStorage.setItem('explore-nepal-wishlist', JSON.stringify(next))
      return next
    })
  }
  return <AuthProvider><TrekCatalogProvider><div className="min-h-screen bg-white text-ink">
    <Header wishlistCount={wishlist.length} />
    <main key={location.pathname} className="page-enter">
      <Routes>
        <Route path="/" element={<Home wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
        <Route path="/destinations" element={<Destinations wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
        <Route path="/packages" element={<Packages wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
        <Route path="/treks/:slug" element={<TrekDetails wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/my-bookings" element={<RequireUser><MyBookings /></RequireUser>} />
        <Route path="/dashboard" element={<RequireUser staff><StaffDashboard /></RequireUser>} />
        <Route path="/booking/:slug" element={<RequireUser><Booking /></RequireUser>} />
        <Route path="*" element={<Home wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
      </Routes>
    </main>
    <Footer />
  </div></TrekCatalogProvider></AuthProvider>
}
