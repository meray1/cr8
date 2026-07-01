import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import api from '../services/api'

const Contact = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: user?.username || '',
    email: user?.email || '',
    subject: '',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/contact', {
        action: 'send',
        ...formData
      })
      if (response.data.success) {
        setSuccess(true)
        setFormData({
          name: user?.username || '',
          email: user?.email || '',
          subject: '',
          message: ''
        })
      } else {
        setError(response.data.message || 'Failed to send message')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-bg-color min-h-screen relative flex flex-col overflow-x-hidden">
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

        {/* Cute Animal Images */}
        <div className="absolute top-16 left-6 md:left-24 w-24 md:w-36 animate-float opacity-70 hidden sm:block" style={{ animationDuration: '7s' }}>
          <img src="/img/squirrel.png" alt="Squirrel" className="w-full drop-shadow-md" />
        </div>
        <div className="absolute top-24 right-6 md:right-24 w-28 md:w-40 animate-float opacity-70 hidden sm:block" style={{ animationDuration: '8s', animationDelay: '-1s' }}>
          <img src="/img/dino.png" alt="Dino" className="w-full drop-shadow-md" />
        </div>
        <div className="absolute bottom-16 left-8 md:left-32 w-28 md:w-36 animate-float opacity-70 hidden sm:block" style={{ animationDuration: '6.5s', animationDelay: '-2s' }}>
          <img src="/img/hamster.png" alt="Hamster" className="w-full drop-shadow-md" />
        </div>
        <div className="absolute bottom-24 right-8 md:right-32 w-28 md:w-36 animate-float opacity-70 hidden sm:block" style={{ animationDuration: '7.5s', animationDelay: '-3s' }}>
          <img src="/img/frog.png" alt="Frog" className="w-full drop-shadow-md" />
        </div>
      </div>

      <div className="relative z-10 px-4 md:px-10 lg:px-20 mx-auto w-full">
        <Navbar />
      </div>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-4 md:py-6">
        <div className="max-w-3xl w-full auth-card p-6 md:p-8">
          <h2 className="font-poetsen text-darkest-purple text-3xl md:text-4xl text-center mb-1">
            Contact Us
          </h2>
          <p className="font-outfit text-dark-purple text-center text-xs md:text-sm mb-5">
            We'd love to hear from you! Fill out the form below and our team will get back to you within 24 hours.
          </p>

          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2.5 rounded-lg mb-4 text-sm font-outfit flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              <span>Message sent successfully! We'll get back to you soon.</span>
            </div>
          )}

          {error && (
            <div className="error-banner mb-4">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="flex-1">{error}</span>
              <button onClick={() => setError('')} className="flex-shrink-0 ml-2 hover:opacity-70">×</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="name" className="block font-outfit text-dark-purple text-sm font-semibold mb-1">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  disabled={loading}
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field py-2 text-sm"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block font-outfit text-dark-purple text-sm font-semibold mb-1">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  disabled={loading}
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field py-2 text-sm"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="block font-outfit text-dark-purple text-sm font-semibold mb-1">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                required
                disabled={loading}
                value={formData.subject}
                onChange={handleChange}
                className="input-field py-2 text-sm"
                placeholder="What is this regarding?"
              />
            </div>

            <div>
              <label htmlFor="message" className="block font-outfit text-dark-purple text-sm font-semibold mb-1">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                disabled={loading}
                rows={3}
                value={formData.message}
                onChange={handleChange}
                className="input-field py-2 text-sm"
                placeholder="Type your message here..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-btn text-white font-outfit font-bold py-2.5 px-6 rounded-full hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50 mt-1 text-sm md:text-base"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="btn-spinner"></span>
                  Sending...
                </span>
              ) : 'Send Message'}
            </button>
          </form>

          <div className="mt-5 pt-3.5 border-t border-purple/20 text-center font-outfit text-dark-purple">
            <h3 className="font-poetsen text-base md:text-lg mb-2">Other Ways to Reach Us</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs md:text-sm">
              <p><strong>Email:</strong> support@cr8.com</p>
              <p><strong>Instagram:</strong> <a href="https://www.instagram.com/cr8.ceb/?hl=en" target="_blank" rel="noopener noreferrer" className="text-purple hover:underline font-semibold">@cr8.ceb</a></p>
              <p><strong>Location:</strong> Cebu, Philippines</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Contact
