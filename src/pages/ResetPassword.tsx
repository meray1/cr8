import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API_URL = 'https://cr8appdev.dcism.org/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>({});

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link');
      setVerifying(false);
      return;
    }

    // Verify token
    axios.post(`${API_URL}/auth.php?action=verify-reset-token`, { token })
      .then(() => {
        setTokenValid(true);
        setVerifying(false);
      })
      .catch(() => {
        setError('This reset link is invalid or has expired');
        setVerifying(false);
      });
  }, [token]);

  const validateField = (name: string, value: string) => {
    const errors = { ...fieldErrors };
    switch (name) {
      case 'password':
        errors.password = value.length < 6 ? 'Password must be at least 6 characters' : '';
        if (confirmPassword && value !== confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        } else if (confirmPassword) {
          errors.confirmPassword = '';
        }
        break;
      case 'confirmPassword':
        errors.confirmPassword = value !== password ? 'Passwords do not match' : '';
        break;
    }
    setFieldErrors(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth.php?action=reset-password`, {
        token,
        password
      });

      if (response.data.success) {
        setSuccess(true);
        setMessage('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(response.data.message || 'Failed to reset password');
      }
    } catch (err) {
      const errorObj = err as { response?: { data?: { message?: string } } }
      setError(errorObj.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="bg-bg-color min-h-screen relative overflow-x-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img src="/img/bubber.png" alt="Decoration" className="absolute top-0 -right-12 w-1/4 opacity-20 animate-float hidden lg:block" />
          <img src="/img/blubber.png" alt="Decoration" className="absolute bottom-0 -left-12 w-1/4 opacity-20 animate-float hidden lg:block" />
        </div>
        <div className="relative z-10">
          <div className="px-4 md:px-10 lg:px-20 mx-auto">
            <Navbar />
          </div>
          <div className="flex items-center justify-center px-4 py-12">
            <div className="auth-card p-8 md:p-10 max-w-md w-full text-center">
              <div className="w-16 h-16 border-4 border-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="font-outfit text-dark-purple">Verifying reset link...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="bg-bg-color min-h-screen relative overflow-x-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img src="/img/bubber.png" alt="Decoration" className="absolute top-0 -right-12 w-1/4 opacity-20 animate-float hidden lg:block" />
          <img src="/img/blubber.png" alt="Decoration" className="absolute bottom-0 -left-12 w-1/4 opacity-20 animate-float hidden lg:block" />
        </div>
        <div className="relative z-10">
          <div className="px-4 md:px-10 lg:px-20 mx-auto">
            <Navbar />
          </div>
          <div className="flex items-center justify-center px-4 py-12">
            <div className="auth-card p-8 md:p-10 max-w-md w-full text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="font-poetsen text-darkest-purple text-2xl md:text-3xl mb-4">Invalid Reset Link</h2>
              <p className="font-outfit text-dark-purple mb-6">{error}</p>
              <Link
                to="/forgot-password"
                className="inline-block gradient-btn text-white font-outfit font-bold py-3 px-6 rounded-full hover:scale-105 transition duration-300 ease-in-out"
              >
                Request New Link
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="bg-bg-color min-h-screen relative overflow-x-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img src="/img/bubber.png" alt="Decoration" className="absolute top-0 -right-12 w-1/4 opacity-20 animate-float hidden lg:block" />
          <img src="/img/blubber.png" alt="Decoration" className="absolute bottom-0 -left-12 w-1/4 opacity-20 animate-float hidden lg:block" />
        </div>
        <div className="relative z-10">
          <div className="px-4 md:px-10 lg:px-20 mx-auto">
            <Navbar />
          </div>
          <div className="flex items-center justify-center px-4 py-12">
            <div className="auth-card p-8 md:p-10 max-w-md w-full text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="font-poetsen text-darkest-purple text-2xl md:text-3xl mb-4">Success!</h2>
              <p className="font-outfit text-dark-purple mb-6">{message}</p>
            </div>
          </div>
        </div>
      </div>
    );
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
        <div className="auth-card p-8 md:p-10 max-w-md w-full">
          <h2 className="font-poetsen text-darkest-purple text-3xl md:text-4xl text-center mb-6">
            Reset Your Password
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
            <div>
              <label htmlFor="password" className="block font-outfit text-dark-purple font-semibold mb-2">
                New Password
              </label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={(e) => validateField('password', e.target.value)}
                  className={`input-field pr-10 ${fieldErrors.password ? 'input-error' : ''}`}
                  placeholder="Enter new password"
                  required
                  disabled={loading}
                  minLength={6}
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
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block font-outfit text-dark-purple font-semibold mb-2">
                Confirm Password
              </label>
              <div className="password-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={(e) => validateField('confirmPassword', e.target.value)}
                  className={`input-field pr-10 ${fieldErrors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Confirm new password"
                  required
                  disabled={loading}
                  minLength={6}
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="password-toggle" tabIndex={-1}>
                  {showConfirmPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
              {confirmPassword && (
                <p className={`text-xs mt-1 font-outfit flex items-center gap-1 ${password === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                  {password === confirmPassword ? (
                    <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg> Passwords match</>
                  ) : (
                    <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg> Passwords do not match</>
                  )}
                </p>
              )}
              {fieldErrors.confirmPassword && !confirmPassword && <p className="field-error-text">{fieldErrors.confirmPassword}</p>}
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
                  Resetting Password...
                </>
              ) : (
                'Reset Password'
              )}
            </button>
          </form>

          <p className="mt-6 text-center font-outfit text-dark-purple">
            Remember your password?{' '}
            <Link to="/login" className="text-purple font-semibold hover:text-light-purple">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
