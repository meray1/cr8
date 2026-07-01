import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../services/api'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string }>({})

  const validateField = (field: 'email', value: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (field === 'email') {
        if (value.trim() === '') {
          next.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          next.email = 'Please enter a valid email address'
        } else {
          next.email = undefined
        }
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth?action=forgot-password', { email })
      if (response.data.success) {
        setSuccess(true)
      } else {
        setError(response.data.message || 'Failed to send reset email')
      }
    } catch (err) {
      const errorObj = err as { response?: { data?: { message?: string } } }
      setError(errorObj.response?.data?.message || 'An error occurred. Please try again.')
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
            Reset Password
          </h2>

          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-in">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="success-banner mb-4">
                <p className="font-semibold">Check your email!</p>
                <p className="text-sm mt-2">
                  We've sent a password reset link to {email}. Please check your inbox and follow the instructions.
                </p>
              </div>
              <Link to="/login" className="text-purple hover:text-light-purple font-semibold">
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <p className="font-outfit text-dark-purple text-center mb-6">
                Enter your email address and we'll send you a link to reset your password.
              </p>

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
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => validateField('email', email)}
                    required
                    disabled={loading}
                    className={`input-field ${fieldErrors.email ? 'input-error' : ''}`}
                    placeholder="Enter your email"
                  />
                  {fieldErrors.email && <p className="field-error-text">{fieldErrors.email}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-btn text-white font-outfit font-bold py-3 px-6 rounded-full hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="btn-spinner"></span>
                      Sending...
                    </span>
                  ) : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link to="/login" className="text-purple hover:text-light-purple font-semibold">
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}

export default ForgotPassword
