import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'

const Register = () => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    address: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const { register } = useAuth()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const getPasswordStrength = (pw: string): { label: string; color: string; width: string } => {
    if (pw.length === 0) return { label: '', color: '', width: '0%' }
    let score = 0
    if (pw.length >= 6) score++
    if (pw.length >= 10) score++
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    if (score <= 1) return { label: 'Weak', color: 'bg-red-500', width: '25%' }
    if (score <= 2) return { label: 'Fair', color: 'bg-yellow-500', width: '50%' }
    if (score <= 3) return { label: 'Good', color: 'bg-blue-500', width: '75%' }
    return { label: 'Strong', color: 'bg-green-500', width: '100%' }
  }

  const validateField = (name: string, value: string) => {
    const errors = { ...fieldErrors }
    switch (name) {
      case 'first_name':
        errors.first_name = value.length < 2 ? 'First name must be at least 2 characters' : ''
        break
      case 'last_name':
        errors.last_name = value.length < 2 ? 'Last name must be at least 2 characters' : ''
        break
      case 'username':
        errors.username = value.length < 3 ? 'Username must be at least 3 characters' : ''
        break
      case 'email':
        errors.email = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Please enter a valid email' : ''
        break
      case 'password':
        errors.password = value.length < 6 ? 'Password must be at least 6 characters' : ''
        if (formData.confirm_password && value !== formData.confirm_password) {
          errors.confirm_password = 'Passwords do not match'
        } else if (formData.confirm_password) {
          errors.confirm_password = ''
        }
        break
      case 'confirm_password':
        errors.confirm_password = value !== formData.password ? 'Passwords do not match' : ''
        break
    }
    setFieldErrors(errors)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)

    try {
      const registerData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        address: formData.address,
      }
      await register(registerData)
      navigate('/dashboard')
    } catch (err) {
      const errorObj = err as { response?: { data?: { message?: string } } }
      setError(errorObj.response?.data?.message || 'Registration failed. Please try again.')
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
        <div className="auth-card p-8 md:p-10 max-w-2xl w-full">
          <h2 className="font-poetsen text-darkest-purple text-3xl md:text-4xl text-center mb-6">
            Create Account
          </h2>

          {error && (
            <div className="error-banner">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
              <button onClick={() => setError('')} className="ml-auto flex-shrink-0 hover:opacity-70 transition-opacity">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="first_name" className="block font-outfit text-dark-purple font-semibold mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  onBlur={(e) => validateField(e.target.name, e.target.value)}
                  required
                  disabled={loading}
                  className={`input-field ${fieldErrors.first_name ? 'input-error' : ''}`}
                />
                {fieldErrors.first_name && <p className="field-error-text">{fieldErrors.first_name}</p>}
              </div>

              <div>
                <label htmlFor="last_name" className="block font-outfit text-dark-purple font-semibold mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  onBlur={(e) => validateField(e.target.name, e.target.value)}
                  required
                  disabled={loading}
                  className={`input-field ${fieldErrors.last_name ? 'input-error' : ''}`}
                />
                {fieldErrors.last_name && <p className="field-error-text">{fieldErrors.last_name}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="username" className="block font-outfit text-dark-purple font-semibold mb-2">
                Username *
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                onBlur={(e) => validateField(e.target.name, e.target.value)}
                required
                disabled={loading}
                className={`input-field ${fieldErrors.username ? 'input-error' : ''}`}
              />
              {fieldErrors.username && <p className="field-error-text">{fieldErrors.username}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block font-outfit text-dark-purple font-semibold mb-2">
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={(e) => validateField(e.target.name, e.target.value)}
                required
                disabled={loading}
                className={`input-field ${fieldErrors.email ? 'input-error' : ''}`}
              />
              {fieldErrors.email && <p className="field-error-text">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="address" className="block font-outfit text-dark-purple font-semibold mb-2">
                Address (Optional)
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={loading}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="password" className="block font-outfit text-dark-purple font-semibold mb-2">
                  Password *
                </label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={(e) => validateField('password', e.target.value)}
                    required
                    disabled={loading}
                    className={`input-field pr-10 ${fieldErrors.password ? 'input-error' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle" tabIndex={-1}>
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
                {fieldErrors.password && <p className="field-error-text">{fieldErrors.password}</p>}
                {formData.password && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getPasswordStrength(formData.password).color} transition-all duration-300 rounded-full`}
                        style={{ width: getPasswordStrength(formData.password).width }}
                      />
                    </div>
                    <p className={`text-xs mt-1 font-outfit ${getPasswordStrength(formData.password).color.replace('bg-', 'text-')}`}>
                      {getPasswordStrength(formData.password).label}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirm_password" className="block font-outfit text-dark-purple font-semibold mb-2">
                  Confirm Password *
                </label>
                <div className="password-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirm_password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    onBlur={(e) => validateField('confirm_password', e.target.value)}
                    required
                    disabled={loading}
                    className={`input-field pr-10 ${fieldErrors.confirm_password ? 'input-error' : ''}`}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="password-toggle" tabIndex={-1}>
                    {showConfirmPassword ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
                {formData.confirm_password && (
                  <p className={`text-xs mt-1 font-outfit flex items-center gap-1 ${formData.password === formData.confirm_password ? 'text-green-600' : 'text-red-500'}`}>
                    {formData.password === formData.confirm_password ? (
                      <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg> Passwords match</>
                    ) : (
                      <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg> Passwords do not match</>
                    )}
                  </p>
                )}
                {fieldErrors.confirm_password && !formData.confirm_password && <p className="field-error-text">{fieldErrors.confirm_password}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-btn text-white font-outfit font-bold py-3 px-6 rounded-full hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="btn-spinner" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating Account...
                </>
              ) : (
                'Register'
              )}
            </button>
          </form>

          <p className="mt-6 text-center font-outfit text-dark-purple">
            Already have an account?{' '}
            <Link to="/login" className="text-purple font-semibold hover:text-light-purple">
              Login here
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  )
}

export default Register
