import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Navbar from '../components/Navbar'
import api from '../services/api'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  const validateField = (field: 'email' | 'password', value: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (field === 'email') {
        next.email = value.trim() === '' ? 'Email or username is required' : undefined
      } else if (field === 'password') {
        next.password = value.trim() === '' ? 'Password is required' : undefined
      }
      return next
    })
  }
  const navigate = useNavigate()
  const { login } = useAuth()
  const { addToCart, addToWishlist } = useCart()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      
      // Check for redirect intent
      const redirectData = localStorage.getItem('redirectAfterLogin')
      if (redirectData) {
        const intent = JSON.parse(redirectData)
        localStorage.removeItem('redirectAfterLogin')
        
        if (intent.action === 'addToCart') {
          // Add item to cart and go to shop
          try {
            await addToCart(intent.productId, intent.quantity || 1, intent.variantId)
            navigate('/shop')
            return
          } catch (err) {
            console.error('Failed to add to cart:', err)
          }
        } else if (intent.action === 'addToWishlist') {
          try {
            await addToWishlist(intent.productId)
            navigate('/shop')
            return
          } catch (err) {
            console.error('Failed to add to wishlist:', err)
          }
        } else if (intent.action === 'sellProducts') {
          // Check user role and redirect accordingly
          const response = await api.get('/auth?action=check')
          if (response.data.success) {
            const user = response.data.user
            if (user.role === 'artist') {
              navigate('/dashboard')
            } else {
              navigate('/artist-application')
            }
            return
          }
        }
      }
      
      // Default redirect
      navigate('/dashboard')
    } catch (err) {
      const errorObj = err as { response?: { data?: { message?: string } } }
      setError(errorObj.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-bg-color min-h-screen relative overflow-x-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -right-12 w-1/4 hidden lg:block animate-float">
          <img
            src="/img/bubber.png"
            alt="Decoration"
            className="w-full opacity-20 -scale-x-100"
          />
        </div>
        <div className="absolute bottom-0 -left-12 w-1/4 hidden lg:block animate-float">
          <img
            src="/img/blubber.png"
            alt="Decoration"
            className="w-full opacity-20 -scale-x-100"
          />
        </div>
        <div className="absolute top-1/3 -left-16 w-1/5 hidden lg:block animate-float" style={{ animationDelay: '-2s' }}>
          <img
            src="/img/bubber.png"
            alt="Decoration"
            className="w-full opacity-15"
          />
        </div>
        <div className="absolute bottom-1/4 -right-16 w-1/5 hidden lg:block animate-float" style={{ animationDelay: '-3s' }}>
          <img
            src="/img/blubber.png"
            alt="Decoration"
            className="w-full opacity-15"
          />
        </div>
      </div>

      <div className="relative z-10">
        <div className="px-4 md:px-10 lg:px-20 mx-auto">
          <Navbar />
        </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full auth-card p-8 md:p-10">
          <h2 className="font-poetsen text-darkest-purple text-3xl md:text-4xl text-center mb-6">
            Welcome Back
          </h2>

          {error && (
            <div className="error-banner mb-4">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="flex-1">{error}</span>
              <button onClick={() => setError('')} className="flex-shrink-0 ml-2 hover:opacity-70">×</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block font-outfit text-dark-purple font-semibold mb-2">
                Email or Username
              </label>
              <input
                type="text"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => validateField('email', email)}
                required
                disabled={loading}
                className={`input-field ${fieldErrors.email ? 'input-error' : ''}`}
                placeholder="Enter your email or username"
              />
              {fieldErrors.email && <p className="field-error-text">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block font-outfit text-dark-purple font-semibold mb-2">
                Password
              </label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => validateField('password', password)}
                  required
                  disabled={loading}
                  className={`input-field pr-10 ${fieldErrors.password ? 'input-error' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && <p className="field-error-text">{fieldErrors.password}</p>}
            </div>

            <div className="flex items-center justify-between">
              <Link to="/forgot-password" className="text-sm text-purple hover:text-light-purple">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-btn text-white font-outfit font-bold py-3 px-6 rounded-full hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="btn-spinner"></span>
                  Logging in...
                </span>
              ) : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center font-outfit text-dark-purple">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple font-semibold hover:text-light-purple">
              Register here
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  )
}

export default Login
