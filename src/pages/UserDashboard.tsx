import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Receipt from '../components/Receipt'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Table } from '../components/ui/Table'
import { Modal } from '../components/ui/Modal'
import api from '../services/api'

interface Variant {
  id: number
  variant_name: string
  quantity: number
  price: number
  image: string | null
}

interface Product {
  id: number
  product_name: string
  description: string
  price: number
  quantity: number
  image: string
  variants: Variant[]
  is_active: number
  deactivation_reason?: string
}

interface Order {
  id: number
  order_no: string
  total: number
  address: string
  payment_method: string
  proof_path: string
  proof_delivery: string | null
  created_at: string
  item_count: number
  status: string
  tracking_number: string | null
  cancel_reason?: string | null
  refund_status?: 'Pending' | 'Refunded' | 'Not Required' | null
  refund_proof?: string | null
  customer_name?: string
  items?: Array<{
    product_id: number
    product_name: string
    image: string
    image_url?: string
    quantity: number
    price: string
    variant_name: string | null
    review_id?: number
    review_rating?: number
    review_comments?: string
  }> | string
  artist_earnings?: number
  review_id?: number
  review_rating?: number
  review_comments?: string
}

interface SalesData {
  total_sales: number
  total_orders: number
  products_sold: number
  recent_orders: Order[]
  top_products: Array<{
    id: number
    product_name: string
    image: string
    units_sold: number
    revenue: number
  }>
}

const UserDashboard = () => {
  const { user, logout } = useAuth()
  const { wishlist, removeFromWishlist, moveToCart } = useCart()
  const [activeTab, setActiveTab] = useState<'profile' | 'wishlist' | 'orders' | 'manage-products' | 'sales-reports'>('profile')
  const [orders, setOrders] = useState<Order[]>([])
  const [uploadingProof, setUploadingProof] = useState<number | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<string>('For Review')
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set())
  const [showReceipt, setShowReceipt] = useState(false)
  const [receiptData, setReceiptData] = useState<any>(null)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelOrderId, setCancelOrderId] = useState<number | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancellingOrder, setCancellingOrder] = useState(false)
  const [showRefundProofModal, setShowRefundProofModal] = useState(false)
  const [refundProofUrl, setRefundProofUrl] = useState('')
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    username: user?.username || '',
    address: user?.address || '',
    phone: user?.phone || ''
  })

  // Manage Products state
  const [products, setProducts] = useState<Product[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)
  const [productFormData, setProductFormData] = useState({
    product_name: '',
    description: '',
    price: '',
    quantity: ''
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [hasVariants, setHasVariants] = useState(false)
  const [variants, setVariants] = useState<Array<{name: string; quantity: string; price: string; image: File | null; existingImage?: string | null; variantId?: number}>>([{name: '', quantity: '', price: '', image: null}])
  const [submittingProduct, setSubmittingProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [productSearch, setProductSearch] = useState('')

  // Sales Reports state
  const [salesData, setSalesData] = useState<SalesData | null>(null)
  const [salesLoading, setSalesLoading] = useState(false)
  
  // Review state
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewOrderId, setReviewOrderId] = useState<number | null>(null)
  const [reviewId, setReviewId] = useState<number | null>(null)
  const [reviewProductId, setReviewProductId] = useState<number | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComments, setReviewComments] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders()
      
      // Set up polling to refresh orders every 3 seconds
      const intervalId = setInterval(() => {
        loadOrders()
      }, 3000) // 3 seconds
      
      // Cleanup interval when tab changes or component unmounts
      return () => clearInterval(intervalId)
    } else if (activeTab === 'manage-products' && user?.role === 'artist') {
      loadProducts(true) // Show loading on initial load
      
      // Set up polling to refresh products every 3 seconds
      const intervalId = setInterval(() => {
        loadProducts(false) // Don't show loading on auto-refresh
      }, 3000) // 3 seconds
      
      // Cleanup interval when tab changes or component unmounts
      return () => clearInterval(intervalId)
    } else if (activeTab === 'sales-reports' && user?.role === 'artist') {
      loadSalesData()
    }
  }, [activeTab, user])

  const loadOrders = async () => {
    try {
      const response = await api.get('/orders.php?action=list')
      if (response.data.success) {
        setOrders(response.data.orders)
      }
    } catch (error) {
      console.error('Failed to load orders:', error)
    }
  }

  const handleProofUpload = async (orderId: number, file: File) => {
    setUploadingProof(orderId)
    try {
      const formData = new FormData()
      formData.append('proof_delivery', file)
      formData.append('order_id', orderId.toString())

      const response = await fetch('https://cr8appdev.dcism.org/api/orders.php?action=upload-proof', {
        method: 'POST',
        credentials: 'include',
        body: formData
      })

      const data = await response.json()
      if (data.success) {
        alert('Proof of delivery uploaded successfully!')
        loadOrders()
      } else {
        alert(data.message || 'Failed to upload proof')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload proof of delivery')
    } finally {
      setUploadingProof(null)
    }
  }

  const handleSubmitReview = async () => {
    if (!reviewOrderId || !reviewProductId) return
    
    setSubmittingReview(true)
    try {
      const action = reviewId ? 'update' : 'create'
      const payload: any = {
        order_id: reviewOrderId,
        product_id: reviewProductId,
        rating: reviewRating,
        comments: reviewComments
      }
      
      if (reviewId) {
        payload.review_id = reviewId
      }
      
      const response = await api.post(`/reviews.php?action=${action}`, payload)
      
      if (response.data.success) {
        alert(reviewId ? 'Review updated successfully!' : 'Review submitted successfully!')
        setShowReviewModal(false)
        setReviewOrderId(null)
        setReviewId(null)
        setReviewProductId(null)
        setReviewRating(5)
        setReviewComments('')
        loadOrders() // Reload orders to get updated review status
      } else {
        alert(response.data.message || 'Failed to submit review')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  const handleViewReceipt = (order: Order) => {
    setReceiptData({
      order_no: order.order_no,
      created_at: order.created_at,
      items: order.items || [],
      first_name: (order as any).first_name || user?.first_name || '',
      last_name: (order as any).last_name || user?.last_name || '',
      email: (order as any).email || user?.email || '',
      contact_number: (order as any).contact_number || user?.phone || '',
      address: order.address,
      payment_method: order.payment_method,
      total: order.total,
      tracking_number: order.tracking_number
    })
    setShowReceipt(true)
  }

  const handleCancelOrder = async () => {
    if (!cancelOrderId || !cancelReason.trim()) {
      alert('Please provide a cancellation reason')
      return
    }

    setCancellingOrder(true)
    try {
      const response = await api.post('/orders.php?action=cancel', {
        order_id: cancelOrderId,
        reason: cancelReason
      })

      if (response.data.success) {
        alert('Order cancelled successfully')
        setShowCancelModal(false)
        setCancelOrderId(null)
        setCancelReason('')
        loadOrders() // Reload orders
      } else {
        alert(response.data.message || 'Failed to cancel order')
      }
    } catch (error) {
      console.error('Error cancelling order:', error)
      alert('Failed to cancel order')
    } finally {
      setCancellingOrder(false)
    }
  }

  const handleProfileInputChange = (field: string, value: string) => {
    // Phone validation - only allow numbers and limit to 11 digits
    if (field === 'phone') {
      const numericValue = value.replace(/\D/g, '').slice(0, 11)
      setProfileData({...profileData, [field]: numericValue})
      return
    }
    
    // Apply character limits to text fields
    let processedValue = value
    if (field === 'first_name' || field === 'last_name') {
      processedValue = value.slice(0, 50)
    } else if (field === 'username') {
      processedValue = value.slice(0, 50)
    } else if (field === 'address') {
      processedValue = value.slice(0, 255)
    }
    
    setProfileData({...profileData, [field]: processedValue})
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate phone number if provided
    if (profileData.phone && !profileData.phone.match(/^09\d{9}$/)) {
      alert('Please enter a valid 11-digit phone number starting with 09')
      return
    }
    
    // Validate required fields
    if (!profileData.first_name.trim() || !profileData.last_name.trim()) {
      alert('First name and last name are required')
      return
    }
    
    if (!profileData.username.trim()) {
      alert('Username is required')
      return
    }
    
    try {
      const response = await api.post('/user.php?action=update-profile', profileData)
      if (response.data.success) {
        alert('Profile updated successfully!')
      } else {
        alert('Failed to update profile')
      }
    } catch (error) {
      console.error('Profile update error:', error)
      alert('Failed to update profile')
    }
  }

  // Product Management Functions
  const loadProducts = async (showLoading = true) => {
    if (showLoading) {
      setProductsLoading(true)
    }
    try {
      const response = await fetch('/api/artist_products.php', {
        credentials: 'include'
      })
      const data = await response.json()
      if (data.success) {
        setProducts(data.products || [])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      if (showLoading) {
        setProductsLoading(false)
      }
    }
  }

  const loadSalesData = async () => {
    setSalesLoading(true)
    try {
      const response = await api.get('/artist_sales.php')
      if (response.data.success) {
        setSalesData(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching sales data:', error)
    } finally {
      setSalesLoading(false)
    }
  }

  const resetProductForm = () => {
    setEditingProduct(null)
    setProductFormData({
      product_name: '',
      description: '',
      price: '',
      quantity: ''
    })
    setImageFile(null)
    setHasVariants(false)
    setVariants([{name: '', quantity: '', price: '', image: null}])
  }

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingProduct(true)

    // Validate quantity
    const quantity = parseInt(productFormData.quantity)
    if (isNaN(quantity) || quantity < 0) {
      alert('Quantity must be a valid number and cannot be negative')
      setSubmittingProduct(false)
      return
    }
    if (!editingProduct && quantity === 0) {
      alert('Quantity must be greater than 0 when adding a new product')
      setSubmittingProduct(false)
      return
    }

    // Validate variant quantities if has variants
    if (hasVariants) {
      const validVariants = variants.filter(v => v.name.trim() !== '')
      for (let i = 0; i < validVariants.length; i++) {
        const variantQty = parseInt(validVariants[i].quantity)
        if (isNaN(variantQty) || variantQty < 0) {
          alert(`Variant ${i + 1} quantity must be a valid number and cannot be negative`)
          setSubmittingProduct(false)
          return
        }
        if (!editingProduct && variantQty === 0) {
          alert(`Variant ${i + 1} quantity must be greater than 0 when adding a new product`)
          setSubmittingProduct(false)
          return
        }
      }
    }

    const formDataObj = new FormData()
    formDataObj.append('product_name', productFormData.product_name)
    formDataObj.append('description', productFormData.description)
    formDataObj.append('price', productFormData.price)
    formDataObj.append('quantity', productFormData.quantity)
    formDataObj.append('has_variants', hasVariants ? '1' : '0')
    
    if (editingProduct) {
      formDataObj.append('product_id', editingProduct.id.toString())
    }
    
    if (imageFile) {
      formDataObj.append('image', imageFile)
    }
    
    if (hasVariants) {
      const validVariants = variants.filter(v => v.name.trim() !== '')
      formDataObj.append('variants', JSON.stringify(validVariants.map(v => ({
        name: v.name,
        quantity: v.quantity,
        price: v.price,
        variantId: v.variantId,
        existingImage: v.existingImage
      }))))
      
      validVariants.forEach((variant, index) => {
        if (variant.image) {
          formDataObj.append(`variant_image_${index}`, variant.image)
        }
      })
    }

    try {
      const endpoint = editingProduct ? '/api/update_product.php' : '/api/add_product.php'
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        body: formDataObj
      })
      const data = await response.json()
      
      if (data.success) {
        alert(editingProduct ? 'Product updated successfully!' : 'Product added successfully!')
        setShowProductModal(false)
        resetProductForm()
        loadProducts()
      } else {
        alert(data.message || 'Error saving product')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error saving product')
    } finally {
      setSubmittingProduct(false)
    }
  }

  const addVariant = () => {
    setVariants([...variants, {name: '', quantity: '', price: '', image: null}])
  }

  const removeVariant = (index: number) => {
    const newVariants = variants.filter((_, i) => i !== index)
    if (newVariants.length === 0) {
      setHasVariants(false)
      setVariants([{name: '', quantity: '', price: '', image: null}])
    } else {
      setVariants(newVariants)
    }
  }

  const updateVariantField = (index: number, field: 'name' | 'quantity' | 'price', value: string) => {
    const newVariants = [...variants]
    newVariants[index][field] = value
    setVariants(newVariants)
  }

  const updateVariantImage = (index: number, file: File | null) => {
    const newVariants = [...variants]
    newVariants[index].image = file
    setVariants(newVariants)
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const formData = new FormData()
      formData.append('product_id', productId.toString())

      const response = await fetch('/api/delete_product.php', {
        method: 'POST',
        credentials: 'include',
        body: formData
      })
      const data = await response.json()

      if (data.success) {
        alert('Product deleted successfully')
        loadProducts()
      } else {
        alert(data.message || 'Error deleting product')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error deleting product')
    }
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductFormData({
      product_name: product.product_name,
      description: product.description,
      price: product.price.toString(),
      quantity: product.quantity.toString()
    })
    
    setImageFile(null)
    
    if (product.variants && product.variants.length > 0) {
      setHasVariants(true)
      setVariants(product.variants.map(v => ({
        name: v.variant_name,
        quantity: v.quantity.toString(),
        price: v.price.toString(),
        image: null,
        existingImage: v.image,
        variantId: v.id
      })))
    } else {
      setHasVariants(false)
      setVariants([{name: '', quantity: '', price: '', image: null}])
    }
    
    setShowProductModal(true)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
      <div className="absolute top-10 -left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={true} />

      <main className="container mx-auto px-4 md:px-8 py-8 flex-1 overflow-hidden flex flex-col">
        <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col overflow-hidden">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8 tracking-tight">My Dashboard</h1>

          <div className="flex flex-col lg:flex-row gap-8 flex-1 overflow-hidden min-h-0">
            {/* Sidebar */}
            <aside className="w-full lg:w-64 flex-shrink-0 h-fit">
              <Card className="shadow-lg border-primary/10 bg-card/80 backdrop-blur-md">
                <CardContent className="p-4">
                  <nav className="space-y-1">
                    <button
                      onClick={() => setActiveTab('profile')}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 ${
                        activeTab === 'profile' ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      Profile
                    </button>
                    <button
                      onClick={() => setActiveTab('wishlist')}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 ${
                        activeTab === 'wishlist' ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                      Wishlist
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 ${
                        activeTab === 'orders' ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                      Orders
                    </button>
                    {user?.role === 'artist' && (
                      <>
                        <button
                          onClick={() => setActiveTab('manage-products')}
                          className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 ${
                            activeTab === 'manage-products' ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                          }`}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                          Manage Products
                        </button>
                        <button
                          onClick={() => setActiveTab('sales-reports')}
                          className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 ${
                            activeTab === 'sales-reports' ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                          }`}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                          Sales Reports
                        </button>
                      </>
                    )}
                    {user?.role !== 'artist' && (
                      <Link
                        to="/artist-application"
                        className="w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 text-foreground/80 hover:bg-primary/10 hover:text-primary"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        Become an Artist
                      </Link>
                    )}
                    <div className="pt-4 mt-4 border-t border-border">
                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-3 text-destructive hover:bg-destructive/10"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout
                      </button>
                    </div>
                  </nav>
                </CardContent>
              </Card>
            </aside>

            {/* Main Content */}
            <div className="flex-1 overflow-auto min-h-0 h-fit max-h-full">
              <Card className="h-full shadow-lg border-primary/10 bg-card/80 backdrop-blur-md">
                <CardContent className="p-6 md:p-8">
              {activeTab === 'profile' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Profile Information</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Update your personal details and contact information.</p>
                  </div>
                  
                  <form onSubmit={handleProfileUpdate} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <Input
                        label="First Name"
                        type="text"
                        value={profileData.first_name}
                        onChange={(e) => handleProfileInputChange('first_name', e.target.value)}
                        required
                        maxLength={50}
                        placeholder="John"
                      />
                      <Input
                        label="Last Name"
                        type="text"
                        value={profileData.last_name}
                        onChange={(e) => handleProfileInputChange('last_name', e.target.value)}
                        required
                        maxLength={50}
                        placeholder="Doe"
                      />
                    </div>
                    
                    <Input
                      label="Username"
                      type="text"
                      value={profileData.username}
                      onChange={(e) => handleProfileInputChange('username', e.target.value)}
                      required
                      maxLength={50}
                      placeholder="johndoe"
                      icon={
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      }
                    />
                    
                    <Input
                      label="Address"
                      type="text"
                      value={profileData.address}
                      onChange={(e) => handleProfileInputChange('address', e.target.value)}
                      maxLength={255}
                      placeholder="123 Main St, City, Country"
                      icon={
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      }
                    />
                    
                    <Input
                      label="Phone Number"
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => handleProfileInputChange('phone', e.target.value)}
                      placeholder="09XXXXXXXXX"
                      maxLength={11}
                      pattern="09\d{9}"
                      title="Please enter a valid 11-digit phone number starting with 09"
                      icon={
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      }
                    />
                    
                    <div className="pt-4 border-t border-border">
                      <Button type="submit" className="w-full sm:w-auto h-11 px-8">
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">My Wishlist</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Manage the items you've saved for later.</p>
                  </div>
                  
                  {wishlist.length === 0 ? (
                    <div className="text-center py-12 bg-secondary/30 rounded-xl border border-border border-dashed">
                      <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">Your wishlist is empty</h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">Looks like you haven't saved any items yet. Explore the shop to find something you love!</p>
                      <Link to="/shop" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm h-10 py-2 px-4 text-sm">
                        Explore Shop
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                      {wishlist.map(item => (
                        <Card key={item.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                          <div className="flex flex-col sm:flex-row h-full">
                            <div className="sm:w-32 h-40 sm:h-auto relative bg-secondary/20 flex-shrink-0">
                              <img 
                                src={`https://cr8appdev.dcism.org/${item.image || item.image_url}`} 
                                alt={item.product_name} 
                                className="absolute inset-0 w-full h-full object-cover" 
                                onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                              />
                            </div>
                            <div className="flex-1 p-4 flex flex-col justify-between bg-card">
                              <div>
                                <h3 className="font-bold text-foreground line-clamp-1">{item.product_name}</h3>
                                <p className="text-sm text-muted-foreground mb-2">{item.artist_name}</p>
                                <p className="font-bold text-primary text-lg">₱{item.price.toFixed(2)}</p>
                              </div>
                              <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                                <Button
                                  onClick={() => moveToCart(item.product_id)}
                                  className="flex-1 h-9 text-sm font-medium"
                                >
                                  Move to Cart
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() => removeFromWishlist(item.product_id)}
                                  className="px-3 h-9 text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Order History</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Track, manage, and review your past orders.</p>
                  </div>
                  
                  {orders.length === 0 ? (
                    <div className="text-center py-12 bg-secondary/30 rounded-xl border border-border border-dashed">
                      <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">No orders yet</h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">You haven't placed any orders yet. Once you do, they will appear here.</p>
                      <Link to="/shop" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm h-10 py-2 px-4 text-sm">
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div>
                      {/* Filter Pills */}
                      <div className="flex flex-wrap gap-2 mb-6 p-1 bg-secondary/30 rounded-lg w-fit">
                        {['For Review', 'Processing', 'Out for Delivery', 'Completed', 'Cancelled'].map(status => {
                          const count = orders.filter(o => o.status === status).length;
                          const isSelected = selectedStatus === status;
                          
                          return (
                            <button
                              key={status}
                              onClick={() => setSelectedStatus(status)}
                              className={`px-4 py-2 rounded-md font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
                                isSelected 
                                  ? 'bg-background shadow-sm text-foreground' 
                                  : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                              }`}
                            >
                              {status} 
                              <Badge variant={isSelected ? 'default' : 'secondary'} className="ml-1 px-1.5 min-w-5 h-5 flex items-center justify-center rounded-full text-xs">
                                {count}
                              </Badge>
                            </button>
                          );
                        })}
                      </div>
                      
                      <div className="space-y-4">
                        {orders.filter(o => o.status === selectedStatus).map(order => (
                          <Card key={order.id} className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow">
                            <div className="bg-secondary/30 px-6 py-4 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div>
                                <div className="flex items-center gap-3 mb-1">
                                  <h4 className="font-bold text-foreground text-lg">Order #{order.order_no}</h4>
                                  <Badge 
                                    variant={
                                      order.status === 'Completed' ? 'success' : 
                                      order.status === 'Cancelled' ? 'destructive' : 
                                      order.status === 'For Review' ? 'warning' : 'default'
                                    }
                                  >
                                    {order.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                  <span>{new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                  <span className="w-1 h-1 rounded-full bg-border"></span>
                                  <span>{order.item_count} item{order.item_count !== 1 ? 's' : ''}</span>
                                </div>
                              </div>
                              <div className="text-left sm:text-right w-full sm:w-auto flex flex-row sm:flex-col justify-between sm:justify-start items-center sm:items-end">
                                <p className="font-bold text-xl text-primary">₱{parseFloat(order.total.toString()).toFixed(2)}</p>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                  </svg>
                                  {order.payment_method}
                                </div>
                              </div>
                            </div>

                            <CardContent className="p-0">
                              {/* Product Items */}
                              {order.items && Array.isArray(order.items) && order.items.length > 0 && (
                                <div className="divide-y divide-border">
                                  {order.items
                                    .slice(0, expandedOrders.has(order.id) ? order.items.length : 3)
                                    .map((item, idx) => (
                                    <div key={idx} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center hover:bg-secondary/10 transition-colors">
                                      <div className="w-20 h-20 bg-secondary/20 rounded-md overflow-hidden flex-shrink-0 border border-border/50">
                                        <img 
                                          src={item.image_url || `https://cr8appdev.dcism.org/${item.image}`}
                                          alt={item.product_name}
                                          className="w-full h-full object-cover"
                                          onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <h5 className="font-semibold text-foreground truncate mb-1">{item.product_name}</h5>
                                        {item.variant_name && (
                                          <p className="text-sm text-muted-foreground mb-1">
                                            Variant: <span className="font-medium text-foreground/80">{item.variant_name}</span>
                                          </p>
                                        )}
                                        <div className="flex items-center justify-between mt-2">
                                          <p className="text-sm font-medium">
                                            {item.quantity} × <span className="text-primary">₱{parseFloat(item.price).toFixed(2)}</span>
                                          </p>
                                          
                                          {/* Review Stars Display */}
                                          {item.review_id && (
                                            <div className="flex items-center gap-1.5 bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/20">
                                              <div className="flex text-yellow-500 text-xs">
                                                {'★'.repeat(item.review_rating || 0)}
                                                {'☆'.repeat(5 - (item.review_rating || 0))}
                                              </div>
                                              <span className="text-xs font-medium text-yellow-700">{item.review_rating}/5</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                      
                                      {/* Review Action */}
                                      {order.status === 'Completed' && (
                                        <div className="w-full sm:w-auto mt-2 sm:mt-0">
                                          <Button
                                            variant={item.review_id ? 'outline' : 'primary'}
                                            size="sm"
                                            className={`w-full sm:w-auto ${!item.review_id ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
                                            onClick={() => {
                                              setReviewOrderId(order.id)
                                              setReviewProductId(item.product_id)
                                              
                                              if (item.review_id) {
                                                setReviewId(item.review_id)
                                                setReviewRating(item.review_rating || 5)
                                                setReviewComments(item.review_comments || '')
                                              } else {
                                                setReviewId(null)
                                                setReviewRating(5)
                                                setReviewComments('')
                                              }
                                              setShowReviewModal(true)
                                            }}
                                          >
                                            {item.review_id ? (
                                              <>
                                                <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                Edit Review
                                              </>
                                            ) : (
                                              <>
                                                <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                                                Write Review
                                              </>
                                            )}
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                  
                                  {order.items.length > 3 && (
                                    <div className="p-2 bg-secondary/10">
                                      <button
                                        onClick={() => {
                                          setExpandedOrders(prev => {
                                            const newSet = new Set(prev)
                                            if (newSet.has(order.id)) {
                                              newSet.delete(order.id)
                                            } else {
                                              newSet.add(order.id)
                                            }
                                            return newSet
                                          })
                                        }}
                                        className="w-full text-sm text-primary hover:text-primary/80 font-medium py-2 transition flex items-center justify-center gap-1.5"
                                      >
                                        {expandedOrders.has(order.id) ? (
                                          <>
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                                            Show Less
                                          </>
                                        ) : (
                                          <>
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                            Show {order.items.length - 3} More Item{order.items.length - 3 !== 1 ? 's' : ''}
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              <div className="p-6 bg-card border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Order Details Column 1 */}
                                <div className="space-y-4">
                                  <div>
                                    <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                      Shipping Address
                                    </h5>
                                    <div className="bg-secondary/20 p-3 rounded-md border border-border/50">
                                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{order.address}</p>
                                    </div>
                                  </div>

                                  {order.tracking_number && (
                                    <div>
                                      <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                        Tracking Number
                                      </h5>
                                      <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-md">
                                        <span className="font-mono font-medium text-primary text-sm">{order.tracking_number}</span>
                                        <button className="text-primary hover:text-primary/70" title="Copy to clipboard">
                                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                        </button>
                                      </div>
                                    </div>
                                  )}

                                  {order.status === 'Cancelled' && order.cancel_reason && (
                                    <div>
                                      <h5 className="text-xs font-bold text-destructive uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        Cancellation Reason
                                      </h5>
                                      <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-md">
                                        <p className="text-sm text-destructive font-medium">{order.cancel_reason}</p>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Order Details Column 2 & Actions */}
                                <div className="space-y-4 flex flex-col justify-between">
                                  {/* Delivery Proof Section */}
                                  {order.status === 'Out for Delivery' && (
                                    <div className="bg-primary/5 border border-primary/10 p-4 rounded-lg h-full flex flex-col justify-center">
                                      {!order.proof_delivery ? (
                                        <div className="space-y-3">
                                          <div className="flex items-center gap-2 text-primary font-semibold">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            Upload Proof of Delivery
                                          </div>
                                          <p className="text-xs text-muted-foreground">Please upload a photo of the delivered package or delivery receipt</p>
                                          <div className="relative">
                                            <input
                                              type="file"
                                              accept="image/*"
                                              onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                  handleProofUpload(order.id, e.target.files[0])
                                                }
                                              }}
                                              disabled={uploadingProof === order.id}
                                              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer disabled:opacity-50 transition-colors border border-border rounded-md"
                                            />
                                          </div>
                                          {uploadingProof === order.id && (
                                            <p className="text-xs font-medium text-primary flex items-center gap-1.5">
                                              <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                              Uploading...
                                            </p>
                                          )}
                                        </div>
                                      ) : (
                                        <div>
                                          <div className="flex items-center gap-2 text-green-600 font-semibold mb-3">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            Proof of Delivery Submitted
                                          </div>
                                          <div className="aspect-video w-full max-w-[200px] rounded-md overflow-hidden border border-border shadow-sm">
                                            <img 
                                              src={`https://cr8appdev.dcism.org/${order.proof_delivery}`}
                                              alt="Proof of delivery"
                                              className="w-full h-full object-cover"
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Refund Info */}
                                  {order.status === 'Cancelled' && order.cancel_reason && (
                                    <div>
                                      <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        Refund Status
                                      </h5>
                                      <div className="flex items-center gap-3">
                                        <Badge 
                                          variant={
                                            order.refund_status === 'Refunded' ? 'success' : 
                                            order.refund_status === 'Pending' ? 'warning' : 'secondary'
                                          }
                                        >
                                          {order.refund_status || 'Not Required'}
                                        </Badge>
                                        
                                        {order.refund_status === 'Refunded' && order.refund_proof && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                              setRefundProofUrl(`https://cr8adminappdev.dcism.org/${order.refund_proof}`)
                                              setShowRefundProofModal(true)
                                            }}
                                            className="h-7 text-xs text-green-700 border-green-200 hover:bg-green-50"
                                          >
                                            <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            View Proof
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Action Buttons */}
                                  <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-4 justify-end">
                                    {order.status === 'For Review' && (
                                      <Button
                                        variant="outline"
                                        onClick={() => {
                                          setCancelOrderId(order.id)
                                          setShowCancelModal(true)
                                        }}
                                        className="w-full sm:w-auto text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                                      >
                                        Cancel Order
                                      </Button>
                                    )}
                                    <Button
                                      onClick={() => handleViewReceipt(order)}
                                      className="w-full sm:w-auto"
                                    >
                                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                      View Receipt
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                      
                      {orders.filter(o => o.status === selectedStatus).length === 0 && (
                        <div className="text-center py-16 bg-secondary/20 rounded-xl border border-border border-dashed">
                          <svg className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                          </svg>
                          <p className="text-lg font-medium text-foreground/70">No orders found</p>
                          <p className="text-sm text-muted-foreground mt-1">You don't have any orders with status "{selectedStatus}"</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'manage-products' && (
                <div className="flex flex-col h-full overflow-hidden min-h-0 animate-fade-in space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">Your Products</h2>
                      <p className="text-muted-foreground mt-1 text-sm">Manage your inventory, prices, and product details.</p>
                    </div>
                    <Button 
                      onClick={() => {
                        resetProductForm()
                        setShowProductModal(true)
                      }}
                      className="w-full sm:w-auto"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      Add New Product
                    </Button>
                  </div>

                  {/* Search Bar */}
                  <div className="flex-shrink-0">
                    <Input
                      type="text"
                      placeholder="Search products by name or description..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      icon={
                        <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                      }
                    />
                  </div>
                  
                  {productsLoading ? (
                    <div className="flex-1 flex items-center justify-center min-h-0">
                      <div className="flex flex-col items-center">
                        <svg className="animate-spin h-8 w-8 text-primary mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-muted-foreground font-medium">Loading products...</p>
                      </div>
                    </div>
                  ) : products.length === 0 ? (
                    <div className="text-center py-16 bg-secondary/30 rounded-xl border border-border border-dashed flex-1 min-h-0">
                      <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">No products yet</h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">Start building your store by adding your first product!</p>
                      <Button onClick={() => { resetProductForm(); setShowProductModal(true); }}>
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Add Your First Product
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-hidden flex flex-col min-h-0 border border-border rounded-xl">
                      <div className="overflow-x-auto flex-1">
                        <Table>
                          <thead className="sticky top-0 bg-secondary/80 backdrop-blur-sm z-10 shadow-sm">
                            <tr>
                              <th className="text-left py-4 px-6 font-medium text-muted-foreground text-sm uppercase tracking-wider">Product</th>
                              <th className="text-left py-4 px-6 font-medium text-muted-foreground text-sm uppercase tracking-wider">Price</th>
                              <th className="text-left py-4 px-6 font-medium text-muted-foreground text-sm uppercase tracking-wider">Stock</th>
                              <th className="text-left py-4 px-6 font-medium text-muted-foreground text-sm uppercase tracking-wider">Status</th>
                              <th className="text-right py-4 px-6 font-medium text-muted-foreground text-sm uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {products
                              .filter(product => 
                                product.product_name.toLowerCase().includes(productSearch.toLowerCase()) ||
                                product.description.toLowerCase().includes(productSearch.toLowerCase())
                              )
                              .map(product => (
                              <tr key={product.id} className="hover:bg-secondary/30 transition-colors group">
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary flex-shrink-0 border border-border/50">
                                      <img 
                                        src={`https://cr8appdev.dcism.org/${product.image}`} 
                                        alt={product.product_name} 
                                        className="w-full h-full object-cover"
                                        onError={(e) => { 
                                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect width="64" height="64" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-size="14" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E'
                                        }}
                                      />
                                    </div>
                                    <span className="font-semibold text-foreground">{product.product_name}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-foreground font-medium">₱{parseFloat(product.price.toString()).toFixed(2)}</td>
                                <td className="py-4 px-6">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    product.quantity > 10 ? 'bg-green-100 text-green-800' :
                                    product.quantity > 0 ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                  }`}>
                                    {product.quantity}
                                  </span>
                                </td>
                                <td className="py-4 px-6">
                                  {product.is_active === 0 ? (
                                    <div className="flex flex-col gap-1.5">
                                      <Badge variant="destructive" className="w-fit">Deactivated</Badge>
                                      {product.deactivation_reason && (
                                        <span className="text-xs text-muted-foreground flex items-start gap-1 max-w-[200px]">
                                          <svg className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                          <span className="line-clamp-2">{product.deactivation_reason}</span>
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <Badge variant="success">Active</Badge>
                                  )}
                                </td>
                                <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleEditProduct(product)}
                                    className="h-8"
                                  >
                                    <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    Edit
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="h-8 text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    Delete
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                      
                      {products.filter(product => 
                        product.product_name.toLowerCase().includes(productSearch.toLowerCase()) ||
                        product.description.toLowerCase().includes(productSearch.toLowerCase())
                      ).length === 0 && (
                        <div className="text-center py-12 border-t border-border">
                          <p className="text-muted-foreground font-medium">No products found matching "{productSearch}"</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'sales-reports' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Sales Reports</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Overview of your store's performance and recent sales.</p>
                  </div>
                  
                  {salesLoading ? (
                    <div className="flex-1 flex items-center justify-center py-20 min-h-0">
                      <div className="flex flex-col items-center">
                        <svg className="animate-spin h-8 w-8 text-primary mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-muted-foreground font-medium">Loading sales data...</p>
                      </div>
                    </div>
                  ) : salesData ? (
                    <>
                      {/* Summary Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-primary/5 border-primary/20 shadow-none">
                          <CardContent className="p-6 flex flex-col justify-center items-center text-center">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Total Sales</h3>
                            <p className="text-3xl font-bold text-foreground">₱{salesData.total_sales.toFixed(2)}</p>
                          </CardContent>
                        </Card>
                        
                        <Card className="bg-blue-500/5 border-blue-500/20 shadow-none">
                          <CardContent className="p-6 flex flex-col justify-center items-center text-center">
                            <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mb-4 text-blue-600">
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                            </div>
                            <h3 className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Total Orders</h3>
                            <p className="text-3xl font-bold text-foreground">{salesData.total_orders}</p>
                          </CardContent>
                        </Card>
                        
                        <Card className="bg-emerald-500/5 border-emerald-500/20 shadow-none">
                          <CardContent className="p-6 flex flex-col justify-center items-center text-center">
                            <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                            </div>
                            <h3 className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Products Sold</h3>
                            <p className="text-3xl font-bold text-foreground">{salesData.products_sold}</p>
                          </CardContent>
                        </Card>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Top Products */}
                        {salesData.top_products && salesData.top_products.length > 0 && (
                          <Card className="lg:col-span-1 shadow-sm border-border">
                            <CardHeader className="border-b border-border pb-4">
                              <CardTitle className="text-lg">Top Selling Products</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                              <div className="divide-y divide-border">
                                {salesData.top_products.map((product, idx) => (
                                  <div key={product.id} className="p-4 flex items-center gap-4 hover:bg-secondary/20 transition-colors">
                                    <div className="w-8 h-8 rounded-full bg-secondary text-muted-foreground font-bold flex items-center justify-center text-sm flex-shrink-0">
                                      #{idx + 1}
                                    </div>
                                    <div className="w-12 h-12 rounded-md overflow-hidden bg-secondary flex-shrink-0 border border-border">
                                      <img
                                        src={`https://cr8appdev.dcism.org/${product.image}`}
                                        alt={product.product_name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-semibold text-foreground truncate text-sm">{product.product_name}</p>
                                      <p className="text-xs text-muted-foreground mt-0.5">{product.units_sold} units sold</p>
                                    </div>
                                    <p className="font-bold text-primary whitespace-nowrap text-sm">₱{Number(product.revenue).toFixed(2)}</p>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Recent Orders */}
                        {salesData.recent_orders && salesData.recent_orders.length > 0 && (
                          <Card className="lg:col-span-2 shadow-sm border-border">
                            <CardHeader className="border-b border-border pb-4">
                              <CardTitle className="text-lg">Recent Orders</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                              <div className="overflow-x-auto">
                                <Table>
                                  <thead className="bg-secondary/30">
                                    <tr>
                                      <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Order #</th>
                                      <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Customer</th>
                                      <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Items</th>
                                      <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Date</th>
                                      <th className="text-right py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Earnings</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border">
                                    {salesData.recent_orders.map((order) => (
                                      <tr key={order.id} className="hover:bg-secondary/20 transition-colors">
                                        <td className="py-3 px-4 font-mono text-sm">{order.order_no}</td>
                                        <td className="py-3 px-4 text-sm font-medium">{order.customer_name}</td>
                                        <td className="py-3 px-4 text-sm text-muted-foreground">{typeof order.items === 'string' ? order.items : `${order.item_count} item(s)`}</td>
                                        <td className="py-3 px-4 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                                        <td className="py-3 px-4 text-right font-bold text-primary">
                                          ₱{Number(order.artist_earnings).toFixed(2)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </Table>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      {(!salesData.recent_orders || salesData.recent_orders.length === 0) && (
                        <div className="text-center py-12 bg-secondary/30 rounded-xl border border-border border-dashed">
                          <svg className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          <p className="text-lg font-medium text-foreground/70">No sales data yet</p>
                          <p className="text-sm text-muted-foreground mt-1">Start selling to see your reports!</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-12 bg-destructive/10 rounded-xl border border-destructive/20 text-destructive">
                      <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-lg font-medium">Failed to load sales data</p>
                      <p className="text-sm opacity-80 mt-1">Please try refreshing the page</p>
                    </div>
                  )}
                </div>
              )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      {/* Product Modal */}
      <Modal 
        isOpen={showProductModal} 
        onClose={() => {
          setShowProductModal(false)
          resetProductForm()
        }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        maxWidth="lg"
      >
        <form onSubmit={handleProductSubmit} className="space-y-4">
          <Input
            label="Product Name"
            type="text"
            required
            value={productFormData.product_name}
            onChange={(e) => setProductFormData({...productFormData, product_name: e.target.value})}
            placeholder="Awesome Artwork"
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              required
              rows={4}
              value={productFormData.description}
              onChange={(e) => setProductFormData({...productFormData, description: e.target.value})}
              className="w-full flex min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Describe your product..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price (₱)"
              type="number"
              step="0.01"
              required
              value={productFormData.price}
              onChange={(e) => setProductFormData({...productFormData, price: e.target.value})}
              placeholder="0.00"
            />
            <div>
              <Input
                label="Stock Quantity"
                type="number"
                required
                min={editingProduct ? "0" : "1"}
                value={productFormData.quantity}
                onChange={(e) => setProductFormData({...productFormData, quantity: e.target.value})}
                placeholder="1"
              />
              <p className="text-xs text-muted-foreground mt-1">{editingProduct ? 'Set to 0 for out of stock' : 'Must be at least 1'}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Product Image</label>
            {editingProduct && editingProduct.image && (
              <div className="mb-3 flex items-center gap-3 bg-secondary/20 p-2 rounded-md border border-border">
                <img src={`https://cr8appdev.dcism.org/${editingProduct.image}`} alt="Current" className="h-16 w-16 object-cover rounded border border-border" />
                <p className="text-sm text-muted-foreground font-medium">Current image</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              required={!editingProduct}
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer border border-input rounded-md"
            />
            {editingProduct && <p className="text-xs text-muted-foreground mt-1">Leave empty to keep current image</p>}
          </div>
          
          <div className="border-t border-border pt-4 mt-2">
            <label className="flex items-center gap-2 cursor-pointer w-fit group">
              <input
                type="checkbox"
                checked={hasVariants}
                onChange={(e) => {
                  setHasVariants(e.target.checked)
                  if (!e.target.checked) setVariants([{name: '', quantity: '', price: '', image: null}])
                }}
                className="w-4 h-4 text-primary focus:ring-primary border-input rounded accent-primary cursor-pointer"
              />
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">This product has variants</span>
            </label>
          </div>

          {hasVariants && (
            <div className="space-y-4 pt-2">
              <label className="block text-sm font-medium text-foreground">Variants</label>
              {variants.map((variant, index) => (
                <div key={index} className="border border-border bg-secondary/10 rounded-lg p-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <Badge variant="secondary" className="font-medium">Variant {index + 1}</Badge>
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-sm text-destructive hover:underline font-medium"
                    >
                      Remove
                    </button>
                  </div>
                  <Input
                    type="text"
                    value={variant.name}
                    onChange={(e) => updateVariantField(index, 'name', e.target.value)}
                    placeholder="Variant name (e.g., Red, Large)"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Price (₱)"
                      type="number"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) => updateVariantField(index, 'price', e.target.value)}
                      placeholder="0.00"
                    />
                    <Input
                      label="Quantity"
                      type="number"
                      min={editingProduct ? "0" : "1"}
                      value={variant.quantity}
                      onChange={(e) => updateVariantField(index, 'quantity', e.target.value)}
                      placeholder="Stock"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-2">Image</label>
                    <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                      {(variant.existingImage || variant.image) && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {variant.existingImage && !variant.image && (
                            <div className="flex items-center gap-2">
                              <img src={`https://cr8appdev.dcism.org/${variant.existingImage}`} alt="Current variant" className="h-12 w-12 object-cover rounded border border-border" />
                              <span className="text-xs text-muted-foreground">Current</span>
                            </div>
                          )}
                          {variant.image && (
                            <div className="flex items-center gap-2">
                              <img src={URL.createObjectURL(variant.image)} alt="New variant" className="h-12 w-12 object-cover rounded border border-success" />
                              <span className="text-xs text-success">New</span>
                            </div>
                          )}
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => updateVariantImage(index, e.target.files?.[0] || null)}
                        className="block w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-foreground hover:file:bg-secondary/80 cursor-pointer border border-input rounded-md h-fit"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addVariant}
                className="w-full border-dashed"
              >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                Add Another Variant
              </Button>
            </div>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowProductModal(false)
                resetProductForm()
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submittingProduct}
            >
              {submittingProduct ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {editingProduct ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                editingProduct ? 'Update Product' : 'Add Product'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Receipt Modal */}
      {showReceipt && receiptData && (
        <Receipt
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
          orderData={receiptData}
        />
      )}

      {/* Cancel Order Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => {
          setShowCancelModal(false)
          setCancelOrderId(null)
          setCancelReason('')
        }}
        title="Cancel Order"
      >
        <p className="text-muted-foreground mb-4">
          Are you sure you want to cancel this order? Please provide a reason for cancellation.
        </p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">Cancellation Reason</label>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g., Changed my mind, Found a better deal, etc."
            rows={4}
            className="w-full flex min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => {
              setShowCancelModal(false)
              setCancelOrderId(null)
              setCancelReason('')
            }}
          >
            Keep Order
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancelOrder}
            disabled={cancellingOrder || !cancelReason.trim()}
          >
            {cancellingOrder ? 'Cancelling...' : 'Cancel Order'}
          </Button>
        </div>
      </Modal>

      {/* Refund Proof Modal */}
      {showRefundProofModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={() => setShowRefundProofModal(false)}>
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowRefundProofModal(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 text-2xl font-bold"
            >
              ✕
            </button>
            <img
              src={refundProofUrl}
              alt="Refund Proof"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-dark-purple mb-4 font-lilita">
              {reviewId ? 'Edit Review' : 'Add Review'}
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 font-outfit">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="text-3xl focus:outline-none transition-transform hover:scale-110"
                  >
                    {star <= reviewRating ? '★' : '☆'}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-1 font-outfit">{reviewRating} out of 5 stars</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2 font-outfit">Comments</label>
              <textarea
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
                placeholder="Share your experience with this order..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple focus:border-transparent font-outfit"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReviewModal(false)
                  setReviewOrderId(null)
                  setReviewId(null)
                  setReviewRating(5)
                  setReviewComments('')
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-outfit font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 px-4 py-2 bg-purple text-white rounded-lg hover:bg-dark-purple disabled:opacity-50 font-outfit font-semibold"
              >
                {submittingReview ? 'Submitting...' : (reviewId ? 'Update Review' : 'Submit Review')}
              </button>
            </div>
          </div>
        </div>
      )}
      </main>
      </div>
    </div>
  )
}

export default UserDashboard
