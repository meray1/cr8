import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import api from '../services/api'
import { Card, CardContent } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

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
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
      <div className="absolute top-10 -left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={false} />

        <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12 relative z-10">
          <div className="w-full max-w-2xl">
            <Card className="shadow-2xl border-primary/10 bg-card/80 backdrop-blur-md overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3 tracking-tight">Contact Us</h1>
                  <p className="text-muted-foreground text-sm md:text-base max-w-md mx-auto">
                    We'd love to hear from you! Fill out the form below and our team will get back to you within 24 hours.
                  </p>
                </div>

                {success && (
                  <div className="bg-green-500/10 border border-green-500/20 text-green-600 px-4 py-3 rounded-lg mb-6 text-sm font-medium flex items-center gap-3">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    <span>Message sent successfully! We'll get back to you soon.</span>
                  </div>
                )}

                {error && (
                  <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg mb-6 text-sm font-medium flex items-start gap-3">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <span className="flex-1">{error}</span>
                    <button onClick={() => setError('')} className="flex-shrink-0 ml-2 hover:opacity-70">×</button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      label="Name"
                      id="name"
                      name="name"
                      type="text"
                      required
                      disabled={loading}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                    />

                    <Input
                      label="Email"
                      id="email"
                      name="email"
                      type="email"
                      required
                      disabled={loading}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email address"
                    />
                  </div>

                  <Input
                    label="Subject"
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    disabled={loading}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What is this regarding?"
                  />

                  <div className="space-y-1.5">
                    <label htmlFor="message" className="block text-sm font-medium text-foreground">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      disabled={loading}
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors resize-y min-h-[100px]"
                      placeholder="Type your message here..."
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="w-full h-12 text-base font-semibold shadow-md mt-4"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin"></span>
                        Sending...
                      </span>
                    ) : 'Send Message'}
                  </Button>
                </form>

                <div className="mt-10 pt-8 border-t border-border text-center">
                  <h3 className="text-lg font-semibold text-foreground mb-4 tracking-tight">Other Ways to Reach Us</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
                    <p className="flex flex-col items-center gap-1">
                      <span className="font-medium text-foreground">Email</span>
                      <a href="mailto:support@cr8.com" className="hover:text-primary transition-colors">support@cr8.com</a>
                    </p>
                    <p className="flex flex-col items-center gap-1">
                      <span className="font-medium text-foreground">Instagram</span>
                      <a href="https://www.instagram.com/cr8.ceb/?hl=en" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">@cr8.ceb</a>
                    </p>
                    <p className="flex flex-col items-center gap-1">
                      <span className="font-medium text-foreground">Location</span>
                      <span>Cebu, Philippines</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Contact
