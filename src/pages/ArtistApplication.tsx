import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../services/api'
import { Card, CardContent } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

const ArtistApplication = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: user?.email || '',
    full_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.username || '',
    artist_name: user?.artist_name || '',
    contact_number: user?.phone || '',
    portfolio: '',
    product_desc: ''
  })
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    
    // Phone validation - only allow numbers and limit to 11 digits
    if (name === 'contact_number') {
      const numericValue = value.replace(/\D/g, '').slice(0, 11)
      setFormData({
        ...formData,
        [name]: numericValue
      })
      return
    }
    
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!agreedToTerms) {
      setError('You must agree to the Terms & Conditions')
      return
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address')
      return
    }

    // Validate phone number
    if (!formData.contact_number.match(/^09\d{9}$/)) {
      setError('Please enter a valid 11-digit contact number starting with 09')
      return
    }

    // Validate portfolio URL
    try {
      new URL(formData.portfolio)
    } catch {
      setError('Please enter a valid portfolio URL (must start with http:// or https://)')
      return
    }

    // Validate required fields
    if (!formData.full_name.trim()) {
      setError('Full name is required')
      return
    }

    if (!formData.artist_name.trim()) {
      setError('Artist/Crafter name is required')
      return
    }

    if (!formData.product_desc.trim()) {
      setError('Product description is required')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/artist-application?action=submit', formData)
      if (response.data.success) {
        setSuccess(true)
      } else {
        setError(response.data.message || 'Failed to submit application')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    navigate('/login')
    return null
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
      <div className="absolute top-10 -left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={false} />

        <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12 relative z-10">
          <div className="w-full max-w-3xl">
            <Card className="shadow-2xl border-primary/10 bg-card/80 backdrop-blur-md overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3 tracking-tight">Artist Application Form</h1>
                  <p className="text-muted-foreground text-sm md:text-base max-w-md mx-auto">
                    Join our creative community and showcase your artwork!
                  </p>
                </div>

                {success ? (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                      <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-foreground mb-4">Application Submitted!</h2>
                    <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                      Thank you for applying. We will review your application and contact you soon.
                    </p>
                    <Button onClick={() => navigate('/dashboard')} size="lg" className="px-8">
                      Go to Dashboard
                    </Button>
                  </div>
                ) : (
                  <>
                    {error && (
                      <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg mb-6 text-sm font-medium flex items-start gap-3">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="flex-1">{error}</span>
                        <button onClick={() => setError('')} className="flex-shrink-0 ml-2 hover:opacity-70">×</button>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                      {/* Basic Information */}
                      <div className="space-y-5">
                        <h2 className="text-xl font-semibold tracking-tight text-foreground border-b border-border pb-2">Basic Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <Input
                            label="Email Address *"
                            type="email"
                            name="email"
                            id="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            readOnly={!!user?.email}
                          />

                          <Input
                            label="Full Name *"
                            type="text"
                            name="full_name"
                            id="full_name"
                            required
                            value={formData.full_name}
                            onChange={handleChange}
                            maxLength={100}
                          />

                          <Input
                            label="Artist/Crafter Name *"
                            type="text"
                            name="artist_name"
                            id="artist_name"
                            required
                            value={formData.artist_name}
                            onChange={handleChange}
                            maxLength={100}
                          />

                          <Input
                            label="Contact Number *"
                            type="tel"
                            name="contact_number"
                            id="contact_number"
                            required
                            value={formData.contact_number}
                            onChange={handleChange}
                            placeholder="09XXXXXXXXX"
                            maxLength={11}
                            pattern="09\d{9}"
                            title="Please enter a valid 11-digit phone number starting with 09"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Input
                            label="Portfolio/Social Media Link *"
                            type="url"
                            name="portfolio"
                            id="portfolio"
                            required
                            value={formData.portfolio}
                            onChange={handleChange}
                            placeholder="https://..."
                            maxLength={500}
                            pattern="https?://.+"
                            title="Please enter a valid URL starting with http:// or https://"
                          />
                          <p className="text-xs text-muted-foreground ml-1">
                            Please provide a Google Drive link or a link to any site that shows your portfolio.
                          </p>
                        </div>
                      </div>

                      {/* Product Information */}
                      <div className="space-y-5">
                        <h2 className="text-xl font-semibold tracking-tight text-foreground border-b border-border pb-2">Product Information</h2>
                        <div className="space-y-1.5">
                          <label htmlFor="product_desc" className="block text-sm font-medium text-foreground">
                            Product Descriptions <span className="text-destructive">*</span>
                          </label>
                          <textarea
                            name="product_desc"
                            id="product_desc"
                            required
                            value={formData.product_desc}
                            onChange={handleChange}
                            rows={4}
                            maxLength={1000}
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors resize-y min-h-[100px]"
                            placeholder="Describe the products you plan to sell..."
                          />
                          <div className="flex justify-end">
                            <p className="text-xs text-muted-foreground">
                              {formData.product_desc.length}/1000 characters
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Terms & Conditions */}
                      <div className="pt-4 border-t border-border">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={agreedToTerms}
                            onChange={(e) => setAgreedToTerms(e.target.checked)}
                            required
                            id="terms-checkbox"
                            className="h-5 w-5 rounded border-input text-primary focus:ring-primary focus:ring-offset-background bg-transparent"
                          />
                          <label htmlFor="terms-checkbox" className="text-sm font-medium text-foreground cursor-pointer">
                            I have read and agree to the{' '}
                            <button
                              type="button"
                              onClick={() => setShowTermsModal(true)}
                              className="text-primary hover:underline font-semibold"
                            >
                              Terms & Conditions
                            </button>{' '}
                            <span className="text-destructive">*</span>
                          </label>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <div className="pt-6">
                        <Button
                          type="submit"
                          size="lg"
                          disabled={loading || !agreedToTerms}
                          className="w-full h-14 text-lg font-bold shadow-md"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <span className="h-5 w-5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin"></span>
                              Submitting...
                            </span>
                          ) : 'Submit Application'}
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Terms Modal */}
        {showTermsModal && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="shadow-2xl border-primary/10 bg-card w-full max-w-2xl mx-auto overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-border bg-muted/30 flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">Terms & Conditions</h2>
                <button onClick={() => setShowTermsModal(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <CardContent className="p-6">
                <div className="prose prose-sm dark:prose-invert max-w-none max-h-96 overflow-y-auto pr-4 space-y-4">
                  <p className="text-muted-foreground">Please read these terms and conditions carefully before submitting your application.</p>
                  
                  <div>
                    <h3 className="font-bold text-foreground text-lg mb-1">1. Eligibility</h3>
                    <p className="text-muted-foreground">Artists must be 18 years or older to apply. All submitted artwork must be the original, sole creation of the applicant.</p>
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-foreground text-lg mb-1">2. Submissions</h3>
                    <p className="text-muted-foreground">All works must be submitted via a public portfolio link (e.g., Google Drive, Behance, personal website). Incomplete applications will not be considered.</p>
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-foreground text-lg mb-1">3. Rights & Reproductions</h3>
                    <p className="text-muted-foreground">By submitting your application, you grant CR8 the non-exclusive right to display your submitted works on our website and social media for promotional purposes. Full credit will always be given to the artist.</p>
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-foreground text-lg mb-1">4. Selection Process</h3>
                    <p className="text-muted-foreground">Our curation team will review all applications. The selection process is based on quality, originality, and alignment with the CR8 brand. We will contact successful applicants via email.</p>
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-foreground text-lg mb-1">5. Agreement</h3>
                    <p className="text-muted-foreground">By checking the "I agree" box, you confirm that you have read, understood, and agree to be bound by these terms and conditions.</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-border">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowTermsModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setAgreedToTerms(true)
                      setShowTermsModal(false)
                    }}
                  >
                    I Agree
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

export default ArtistApplication
