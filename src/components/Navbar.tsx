import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import CartSidebar from './CartSidebar'
import NotificationSidebar from './NotificationSidebar'
import WishlistSidebar from './WishlistSidebar'
import api from '../services/api'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Input } from './ui/Input'

interface NavbarProps {
  showSearch?: boolean
  hideWishlist?: boolean
  hideNotifications?: boolean
}

const Navbar = ({ showSearch = false, hideWishlist = false, hideNotifications = false }: NavbarProps) => {
  const { user, logout } = useAuth()
  const { cart, wishlist } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showCartSidebar, setShowCartSidebar] = useState(false)
  const [showWishlistSidebar, setShowWishlistSidebar] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const loadUnreadCount = async () => {
    try {
      const response = await api.get('/notifications.php?action=unread-count')
      if (response.data.success) {
        setUnreadCount(response.data.count)
      }
    } catch (error) {
      console.error('Failed to load unread count:', error)
    }
  }

  useEffect(() => {
    if (user) {
      loadUnreadCount()
      const interval = setInterval(loadUnreadCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  useEffect(() => {
    if (!showSearch || location.pathname !== '/shop') return

    const timer = setTimeout(() => {
      const params = new URLSearchParams(location.search)
      if (searchQuery.trim()) {
        params.set('search', searchQuery)
      } else {
        params.delete('search')
      }
      navigate(`/shop?${params.toString()}`, { replace: true })
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, showSearch, location.pathname])

  useEffect(() => {
    if (showSearch && location.pathname === '/shop') {
      const params = new URLSearchParams(location.search)
      const urlSearch = params.get('search')
      if (urlSearch && urlSearch !== searchQuery) {
        setSearchQuery(urlSearch)
      }
    }
  }, [location.search, showSearch])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-6">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <span className="font-poetsen text-2xl text-primary tracking-tight">CR8</span>
            </Link>
            
            <nav className="hidden md:flex gap-6">
              <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Shop</Link>
              <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
              {user && (
                <Link to="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Account</Link>
              )}
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-sm font-medium text-primary hover:text-primary-hover transition-colors">Admin</Link>
              )}
            </nav>
          </div>
          
          {showSearch && (
            <div className="hidden md:flex flex-1 max-w-md ml-auto mr-4">
              <form onSubmit={handleSearch} className="w-full relative">
                <svg className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="pl-9 h-9 w-full bg-secondary/50 border-none focus-visible:ring-1"
                />
              </form>
            </div>
          )}

          <div className="flex items-center gap-2">
            {!user ? (
              <div className="hidden md:flex gap-2">
                <Link to="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
                <Link to="/register"><Button size="sm">Sign up</Button></Link>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                {!hideNotifications && (
                  <Button variant="ghost" size="icon" className="relative rounded-full" onClick={() => setShowNotifications(true)}>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && (
                      <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Badge>
                    )}
                  </Button>
                )}
                {!hideWishlist && (
                  <Button variant="ghost" size="icon" className="relative rounded-full" onClick={() => setShowWishlistSidebar(true)}>
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.318a4.5 4.5 0 010-6.364z" />
                    </svg>
                    {wishlist.length > 0 && (
                      <Badge variant="default" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                        {wishlist.length}
                      </Badge>
                    )}
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="relative rounded-full" onClick={() => setShowCartSidebar(true)}>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {cart.length > 0 && (
                    <Badge variant="default" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                      {cart.length}
                    </Badge>
                  )}
                </Button>
              </div>
            )}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm transition-transform duration-300 md:hidden flex flex-col ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <span className="font-poetsen text-2xl text-primary">CR8</span>
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
        <div className="flex flex-col p-4 gap-4">
          {showSearch && (
             <form onSubmit={handleSearch} className="w-full relative mb-4">
               <svg className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
               </svg>
               <Input
                 type="text"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search products..."
                 className="pl-9 bg-secondary/50"
               />
             </form>
          )}
          <Link to="/shop" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 border-b border-border/50">Shop</Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 border-b border-border/50">Contact Us</Link>
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 border-b border-border/50">My Account</Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 text-primary border-b border-border/50">Admin Panel</Link>
              )}
              <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-lg font-medium py-2 text-destructive text-left mt-4">
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 border-b border-border/50">Log In</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium py-2 text-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>

      <CartSidebar isOpen={showCartSidebar} onClose={() => setShowCartSidebar(false)} />
      <WishlistSidebar isOpen={showWishlistSidebar} onClose={() => setShowWishlistSidebar(false)} />
      <NotificationSidebar isOpen={showNotifications} onClose={() => setShowNotifications(false)} onNotificationRead={loadUnreadCount} />
    </>
  )
}

export default Navbar

