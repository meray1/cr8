import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Receipt from '../components/Receipt'
import { Card, CardContent } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

interface Location {
  code: string
  name: string
}

const Checkout = () => {
  const { cart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    streetAddress: '',
    region: '070000000', // Central Visayas
    province: '072200000', // Cebu
    city: '',
    barangay: '',
    postalCode: '',
    paymentMethod: ''
  })
  const [regions, setRegions] = useState<Location[]>([])
  const [provinces, setProvinces] = useState<Location[]>([])
  const [cities, setCities] = useState<Location[]>([])
  const [barangays, setBarangays] = useState<Location[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [showReceipt, setShowReceipt] = useState(false)
  const [receiptData, setReceiptData] = useState<any>(null)
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const API_PH = 'https://psgc.gitlab.io/api'

  // Prefill user data
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        streetAddress: user.address || ''
      }))
    }
  }, [user])

  useEffect(() => {
    fetchRegions()
  }, [])

  useEffect(() => {
    if (formData.region) fetchProvinces(formData.region)
  }, [formData.region])

  useEffect(() => {
    if (formData.province) fetchCities(formData.province)
  }, [formData.province])

  useEffect(() => {
    if (formData.city) fetchBarangays(formData.city)
  }, [formData.city])

  useEffect(() => {
    if (formData.paymentMethod && formData.paymentMethod !== 'cod') {
      setShowQR(true)
    } else {
      setShowQR(false)
    }
  }, [formData.paymentMethod])

  const fetchRegions = async () => {
    try {
      const response = await fetch(`${API_PH}/regions/`)
      const data = await response.json()
      setRegions(data.sort((a: Location, b: Location) => a.name.localeCompare(b.name)))
      fetchProvinces('070000000')
    } catch (error) {
      console.error('Failed to fetch regions:', error)
    }
  }

  const fetchProvinces = async (regionCode: string) => {
    try {
      const response = await fetch(`${API_PH}/regions/${regionCode}/provinces/`)
      const data = await response.json()
      setProvinces(data.sort((a: Location, b: Location) => a.name.localeCompare(b.name)))
      if (regionCode === '070000000') {
        fetchCities('072200000')
      }
    } catch (error) {
      console.error('Failed to fetch provinces:', error)
    }
  }

  const fetchCities = async (provinceCode: string) => {
    try {
      const response = await fetch(`${API_PH}/provinces/${provinceCode}/cities-municipalities/`)
      const data = await response.json()
      setCities(data.sort((a: Location, b: Location) => a.name.localeCompare(b.name)))
    } catch (error) {
      console.error('Failed to fetch cities:', error)
    }
  }

  const fetchBarangays = async (cityCode: string) => {
    try {
      const response = await fetch(`${API_PH}/cities-municipalities/${cityCode}/barangays/`)
      const data = await response.json()
      setBarangays(data.sort((a: Location, b: Location) => a.name.localeCompare(b.name)))
    } catch (error) {
      console.error('Failed to fetch barangays:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // Phone validation - only allow numbers and limit to 11 digits
    if (name === 'phone') {
      const numericValue = value.replace(/\D/g, '').slice(0, 11)
      setFormData(prev => ({ ...prev, [name]: numericValue }))
      return
    }
    
    // Postal code - only numbers
    if (name === 'postalCode') {
      const numericValue = value.replace(/\D/g, '')
      setFormData(prev => ({ ...prev, [name]: numericValue }))
      return
    }
    
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0])
    }
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      alert('Please enter a valid email address')
      return
    }

    if (!formData.phone.match(/^09\d{9}$/)) {
      alert('Please enter a valid 11-digit phone number starting with 09')
      return
    }

    if (formData.paymentMethod !== 'cod' && !proofFile) {
      alert('Please upload proof of payment')
      return
    }

    setIsSubmitting(true)

    try {
      const cityName = cities.find(c => c.code === formData.city)?.name || ''
      const provinceName = provinces.find(p => p.code === formData.province)?.name || ''
      const barangayName = barangays.find(b => b.code === formData.barangay)?.name || ''
      
      const formDataToSend = new FormData()
      formDataToSend.append('first_name', formData.firstName)
      formDataToSend.append('last_name', formData.lastName)
      formDataToSend.append('email', formData.email)
      formDataToSend.append('contact_number', formData.phone)
      formDataToSend.append('street_address', formData.streetAddress)
      formDataToSend.append('country', 'Philippines')
      formDataToSend.append('province_text', provinceName)
      formDataToSend.append('city_text', cityName)
      formDataToSend.append('barangay_text', barangayName)
      formDataToSend.append('postal_code', formData.postalCode)
      formDataToSend.append('payment_method', formData.paymentMethod)
      formDataToSend.append('total', total.toString())
      formDataToSend.append('cart_items', JSON.stringify(cart))
      
      if (proofFile) {
        formDataToSend.append('proof', proofFile)
      }

      const response = await fetch('https://cr8appdev.dcism.org/api/orders.php?action=create', {
        method: 'POST',
        credentials: 'include',
        body: formDataToSend
      })

      const data = await response.json()
      console.log('Order response:', data) // Debug log
      
      if (data.success) {
        // Prepare receipt data
        setReceiptData({
          order_no: data.order_no,
          created_at: new Date().toISOString(),
          items: cart.map(item => ({
            product_name: item.product_name,
            variant_name: (item as any).variant_name || '',
            quantity: item.quantity,
            price: item.price,
            image: item.image
          })),
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          contact_number: formData.phone,
          address: `${formData.streetAddress}, ${barangayName}, ${cityName}, ${provinceName}, Philippines ${formData.postalCode}`,
          payment_method: formData.paymentMethod,
          total: total
        })
        setShowReceipt(true)
      } else {
        alert(data.message || 'Failed to place order')
        console.error('Order error:', data)
      }
    } catch (error) {
      console.error('Order error:', error)
      alert('Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
      <div className="absolute top-10 -left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={false} />

      <main className="container mx-auto px-4 md:px-8 py-8 flex-1 flex flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8 tracking-tight text-center">Checkout</h1>
        {cart.length === 0 ? (
          <div className="max-w-4xl mx-auto w-full">
            <Card className="shadow-lg border-primary/10 bg-card/80 backdrop-blur-md">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Your cart is empty</h3>
                <p className="text-muted-foreground mb-6">Looks like you haven't added any items yet.</p>
                <Button onClick={() => navigate('/shop')}>Go to Shop</Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Order Summary */}
              <div className="h-fit lg:sticky lg:top-24">
                <Card className="shadow-lg border-primary/10 bg-card/80 backdrop-blur-md overflow-hidden flex flex-col max-h-[calc(100vh-8rem)]">
                  <div className="p-6 border-b border-border bg-muted/30">
                    <h2 className="text-xl font-bold tracking-tight">Order Summary</h2>
                  </div>
                  <CardContent className="p-0 flex-1 overflow-auto">
                    <div className="divide-y divide-border">
                      {cart.map(item => (
                        <div key={item.id} className="flex gap-4 p-4 sm:p-6 hover:bg-muted/30 transition-colors">
                          <div className="relative w-20 h-20 bg-secondary/20 rounded-md overflow-hidden flex-shrink-0 border border-border">
                            <img 
                              src={`https://cr8appdev.dcism.org/${item.image || item.image_url}`} 
                              alt={item.product_name} 
                              className="absolute inset-0 w-full h-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                            />
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col">
                            <div className="flex justify-between gap-2 items-start">
                              <h3 className="font-semibold text-foreground line-clamp-2">{item.product_name}</h3>
                              <p className="font-bold whitespace-nowrap">₱{(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                            <div className="mt-auto flex justify-between items-end text-sm text-muted-foreground">
                              <span>Qty: {item.quantity}</span>
                              <span>₱{item.price.toFixed(2)} each</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                  <div className="p-6 border-t border-border bg-muted/30">
                    <div className="flex justify-between items-center text-xl font-bold text-foreground">
                      <span>Total</span>
                      <span>₱{total.toFixed(2)}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Right: Shipping Form */}
              <div>
                <Card className="shadow-lg border-primary/10 bg-card/80 backdrop-blur-md">
                  <CardContent className="p-6 md:p-8">
                    <h2 className="text-xl font-bold tracking-tight mb-6">Customer Information</h2>
                    <form onSubmit={handlePlaceOrder} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Input
                          label="First Name *"
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                        />
                        <Input
                          label="Last Name *"
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                        />
                        <Input
                          label="Email *"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                        <Input
                          label="Phone *"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                          maxLength={11}
                          pattern="09\d{9}"
                          title="Please enter a valid 11-digit phone number starting with 09"
                          placeholder="09XXXXXXXXX"
                        />
                      </div>

                      <div className="pt-6 border-t border-border">
                        <h3 className="text-lg font-semibold tracking-tight mb-4">Shipping Address</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-1.5">Region *</label>
                            <select
                              name="region"
                              value={formData.region}
                              onChange={handleInputChange}
                              required
                              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                            >
                              <option value="">Select Region</option>
                              {regions.map(r => (
                                <option key={r.code} value={r.code}>{r.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-1.5">Province *</label>
                            <select
                              name="province"
                              value={formData.province}
                              onChange={handleInputChange}
                              required
                              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                            >
                              <option value="">Select Province</option>
                              {provinces.map(p => (
                                <option key={p.code} value={p.code}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-1.5">City *</label>
                            <select
                              name="city"
                              value={formData.city}
                              onChange={handleInputChange}
                              required
                              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                            >
                              <option value="">Select City</option>
                              {cities.map(c => (
                                <option key={c.code} value={c.code}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-1.5">Barangay *</label>
                            <select
                              name="barangay"
                              value={formData.barangay}
                              onChange={handleInputChange}
                              required
                              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                            >
                              <option value="">Select Barangay</option>
                              {barangays.map(b => (
                                <option key={b.code} value={b.code}>{b.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="mt-5 space-y-5">
                          <Input
                            label="Street Address *"
                            type="text"
                            name="streetAddress"
                            value={formData.streetAddress}
                            onChange={handleInputChange}
                            required
                            placeholder="Building, House No."
                          />

                          <Input
                            label="Postal Code *"
                            type="text"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="pt-6 border-t border-border">
                        <h3 className="text-lg font-semibold tracking-tight mb-4">Payment Method</h3>
                        <div className="space-y-3">
                          <label className="flex items-center p-4 border rounded-lg cursor-pointer transition-colors hover:bg-secondary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="gcash"
                              onChange={handleInputChange}
                              required
                              className="mr-3 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="font-medium text-foreground">GCash</span>
                          </label>
                          <label className="flex items-center p-4 border rounded-lg cursor-pointer transition-colors hover:bg-secondary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="bank"
                              onChange={handleInputChange}
                              className="mr-3 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="font-medium text-foreground">Bank Transfer</span>
                          </label>
                          <label className="flex items-center p-4 border rounded-lg cursor-pointer transition-colors hover:bg-secondary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="maya"
                              onChange={handleInputChange}
                              className="mr-3 text-primary focus:ring-primary h-4 w-4"
                            />
                            <span className="font-medium text-foreground">Maya</span>
                          </label>
                        </div>
                      </div>

                      {showQR && (
                        <div className="pt-6 border-t border-border space-y-5 animate-fade-in">
                          <h3 className="text-lg font-semibold tracking-tight">Complete Payment</h3>
                          <div className="bg-secondary/30 p-4 rounded-xl flex flex-col items-center">
                            <img 
                              src={`https://cr8appdev.dcism.org/cr8images/qrs/${formData.paymentMethod}.jpg`}
                              alt="QR Code"
                              className="w-48 h-48 mx-auto border-4 border-card rounded-xl shadow-md mb-4"
                            />
                            <div className="text-center text-sm bg-destructive/10 text-destructive p-3 rounded-lg w-full">
                              <p className="font-semibold">NOTE: Please pay the exact amount of ₱{total.toFixed(2)}.</p>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-1.5">Upload Proof of Payment *</label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              required
                              className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer border border-input rounded-md p-2 bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                          </div>
                        </div>
                      )}

                      <div className="pt-6">
                        <Button
                          type="submit"
                          size="lg"
                          disabled={isSubmitting}
                          className="w-full h-14 text-lg font-bold shadow-md"
                        >
                          {isSubmitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Receipt Modal */}
      {showReceipt && receiptData && (
        <Receipt
          isOpen={showReceipt}
          onClose={() => {
            setShowReceipt(false)
            navigate('/dashboard')
          }}
          orderData={receiptData}
        />
      )}
      </div>
    </div>
  )
}

export default Checkout
