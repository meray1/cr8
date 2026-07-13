import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Product } from '../types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductModal from '../components/ProductModal'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Badge } from '../components/ui/Badge'
import api from '../services/api'
import { formatImageUrl } from '../utils/image'

const PRODUCTS_PER_PAGE = 12

const FALLBACK_ARTISTS = [
  { id: 101, artist_name: 'Luna Ceramics' },
  { id: 102, artist_name: 'Yarn & Soul' },
  { id: 103, artist_name: 'Flora Studio' },
  { id: 104, artist_name: 'Aura Scents' },
  { id: 105, artist_name: 'Clay & Co.' },
  { id: 106, artist_name: 'Paper & Craft' },
  { id: 107, artist_name: 'Stitch Works' },
]

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    artist_id: 101,
    artist_name: 'Luna Ceramics',
    product_name: 'Handcrafted Ceramic Matcha Bowl',
    description: 'Speckled stoneware matcha bowl with pouring spout, glazed in soothing sage green.',
    price: 850,
    quantity: 12,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 2,
    artist_id: 102,
    artist_name: 'Yarn & Soul',
    product_name: 'Crochet Sunflower Tote Bag',
    description: 'Vibrant handcrafted cotton tote bag featuring intricate sunflower granny squares.',
    price: 650,
    quantity: 8,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 3,
    artist_id: 103,
    artist_name: 'Flora Studio',
    product_name: 'Botanical Art Print Set (A4)',
    description: 'Set of 3 illustrated native flora prints on archival textured 300gsm cotton paper.',
    price: 450,
    quantity: 25,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 4,
    artist_id: 104,
    artist_name: 'Aura Scents',
    product_name: 'Hand-Poured Soy Scented Candle',
    description: 'Eco-friendly soy candle infused with white tea, cedarwood, and calming eucalyptus.',
    price: 520,
    quantity: 15,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 5,
    artist_id: 105,
    artist_name: 'Clay & Co.',
    product_name: 'Polymer Clay Statement Earrings',
    description: 'Lightweight arch dangle earrings in terracotta and blush pastel tones with gold findings.',
    price: 380,
    quantity: 4,
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 6,
    artist_id: 102,
    artist_name: 'Yarn & Soul',
    product_name: 'Vintage Woven Macrame Plant Hanger',
    description: 'Sturdy 100% organic natural cotton rope plant hanger suitable for 5-8 inch ceramic pots.',
    price: 480,
    quantity: 10,
    image: 'https://images.unsplash.com/photo-1521334884684-d80222895322?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 7,
    artist_id: 106,
    artist_name: 'Paper & Craft',
    product_name: 'Custom Leather Sketchbook Journal',
    description: 'Genuine distressed tan leather journal with 160 pages of thick 180gsm unlined art paper.',
    price: 950,
    quantity: 6,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 8,
    artist_id: 103,
    artist_name: 'Flora Studio',
    product_name: 'Holographic Vinyl Sticker Pack',
    description: 'Pack of 10 waterproof, UV-resistant vinyl stickers featuring whimsical celestial animals.',
    price: 180,
    quantity: 50,
    image: 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 9,
    artist_id: 101,
    artist_name: 'Luna Ceramics',
    product_name: 'Hand-Painted Minimalist Mug',
    description: 'Cozy 350ml stoneware coffee mug with ergonomic handle and hand-painted abstract brushstrokes.',
    price: 620,
    quantity: 0,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 10,
    artist_id: 107,
    artist_name: 'Stitch Works',
    product_name: 'Embroidered Linen Bucket Hat',
    description: 'Reversible natural breathable linen bucket hat delicate floral embroidery on the brim.',
    price: 550,
    quantity: 14,
    image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 11,
    artist_id: 104,
    artist_name: 'Aura Scents',
    product_name: 'Natural Crystal Beaded Bracelet',
    description: 'Elastic beaded bracelet handcrafted with genuine rose quartz and amethyst gemstones.',
    price: 350,
    quantity: 18,
    image: 'https://images.unsplash.com/photo-1611591471483-ed104a0609b4?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 12,
    artist_id: 103,
    artist_name: 'Flora Studio',
    product_name: 'Resin Pressed Flower Bookmark',
    description: 'Crystal clear resin bookmark preserving real dried wildflowers and delicate gold leaf flakes.',
    price: 150,
    quantity: 30,
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 13,
    artist_id: 104,
    artist_name: 'Aura Scents',
    product_name: 'Artisanal Cold-Process Lavender Soap',
    description: 'Nourishing botanical soap bar made with organic shea butter and pure lavender essential oil.',
    price: 220,
    quantity: 20,
    image: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 14,
    artist_id: 102,
    artist_name: 'Yarn & Soul',
    product_name: 'Amigurumi Plush Cat Toy',
    description: 'Adorable crocheted calico cat stuffed plushie made with hypoallergenic velvet yarn.',
    price: 420,
    quantity: 3,
    image: 'https://images.unsplash.com/photo-1558679136-e3046f888796?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 15,
    artist_id: 103,
    artist_name: 'Flora Studio',
    product_name: 'Acrylic Landscape Canvas Painting',
    description: 'Original 8x10 inch stretched canvas painting depicting a dreamy golden hour mountain landscape.',
    price: 1500,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 16,
    artist_id: 106,
    artist_name: 'Paper & Craft',
    product_name: 'Hand-Carved Wooden Coaster Set',
    description: 'Set of 4 geometric acacia wood drink coasters finished with protective natural beeswax.',
    price: 580,
    quantity: 11,
    image: 'https://images.unsplash.com/photo-1611486212557-88be5ff6f941?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 17,
    artist_id: 107,
    artist_name: 'Stitch Works',
    product_name: 'Upcycled Denim Pouch Bag',
    description: 'Eco-friendly zippered pouch crafted from vintage denim with inner waterproof lining.',
    price: 320,
    quantity: 9,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 18,
    artist_id: 102,
    artist_name: 'Yarn & Soul',
    product_name: 'Chunky Knit Throw Pillow Cover',
    description: 'Ultra-soft hand-knitted chenille cushion cover (45x45cm) in warm ivory cream.',
    price: 780,
    quantity: 7,
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 19,
    artist_id: 101,
    artist_name: 'Luna Ceramics',
    product_name: 'Speckled Ceramic Incense Holder',
    description: 'Minimalist wheel-thrown dish designed to catch ash cleanly, glazed in matte terracotta.',
    price: 340,
    quantity: 16,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 20,
    artist_id: 106,
    artist_name: 'Paper & Craft',
    product_name: 'Custom Washi Tape Roll (Sunset Theme)',
    description: '15mm wide decorative Japanese paper masking tape featuring gradient pastel cloud designs.',
    price: 120,
    quantity: 40,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=800&auto=format&fit=crop'
  }
]

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [selectedArtist, setSelectedArtist] = useState('')
  const [artists, setArtists] = useState<{id: number, artist_name: string}[]>([])
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' })
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [loginPromptType, setLoginPromptType] = useState<'cart' | 'wishlist'>('cart')
  const [currentPage, setCurrentPage] = useState(1)
  const { addToCart, addToWishlist, wishlist } = useCart()
  const { user } = useAuth()

  // Track previous filter values to reset page only on filter change
  const prevFiltersRef = useRef({ search: searchParams.get('search') || '', artist: selectedArtist })

  useEffect(() => {
    loadProducts(true) // Show loading on initial load
    loadArtists()
    
    // Set up polling to refresh products every 3 seconds
    const intervalId = setInterval(() => {
      loadProducts(false) // Don't show loading on auto-refresh
    }, 3000) // 3 seconds
    
    // Cleanup interval when component unmounts
    return () => clearInterval(intervalId)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const filterProducts = useCallback(() => {
    let filtered = [...products]
    
    const searchQuery = searchParams.get('search')
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.product_description || p.description || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedArtist) {
      filtered = filtered.filter(p => p.artist_id.toString() === selectedArtist)
    }

    setFilteredProducts(filtered)
  }, [products, searchParams, selectedArtist])

  useEffect(() => {
    filterProducts()
  }, [filterProducts])

  // Reset page to 1 only when filter inputs change (not on product poll refresh)
  useEffect(() => {
    const currentSearch = searchParams.get('search') || ''
    const prev = prevFiltersRef.current
    if (currentSearch !== prev.search || selectedArtist !== prev.artist) {
      setCurrentPage(1)
      prevFiltersRef.current = { search: currentSearch, artist: selectedArtist }
    }
  }, [searchParams, selectedArtist])

  const loadProducts = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
    }
    try {
      const response = await api.get('/products?action=get')
      if (response.data.success && response.data.products && response.data.products.length > 0) {
        const apiProducts = response.data.products
        if (apiProducts.length < 20) {
          const needed = 20 - apiProducts.length
          setProducts([...apiProducts, ...FALLBACK_PRODUCTS.slice(0, needed)])
        } else {
          setProducts(apiProducts)
        }
      } else {
        setProducts(FALLBACK_PRODUCTS)
      }
    } catch {
      setProducts(FALLBACK_PRODUCTS)
    } finally {
      if (showLoading) {
        setLoading(false)
      }
    }
  }

  const loadArtists = async () => {
    try {
      const response = await api.get('/artists?action=get')
      if (response.data.success && response.data.artists && response.data.artists.length > 0) {
        setArtists(response.data.artists)
      } else {
        setArtists(FALLBACK_ARTISTS)
      }
    } catch {
      setArtists(FALLBACK_ARTISTS)
    }
  }



  // Pagination derived values
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PRODUCTS_PER_PAGE
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE)

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    const pages: (number | 'ellipsis')[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (safePage > 3) pages.push('ellipsis')
      const start = Math.max(2, safePage - 1)
      const end = Math.min(totalPages - 1, safePage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (safePage < totalPages - 2) pages.push('ellipsis')
      pages.push(totalPages)
    }
    return pages
  }

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: '', type: 'success' }), 3000)
  }

  const handleAddToCart = async (productId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      localStorage.setItem('redirectAfterLogin', JSON.stringify({ action: 'addToCart', productId }))
      setLoginPromptType('cart')
      setShowLoginPrompt(true)
      return
    }
    try {
      await addToCart(productId, 1)
      showNotification('Product added to cart!')
    } catch (error) {
      const err = error as { message?: string }
      showNotification(err.message || 'Failed to add to cart', 'error')
    }
  }

  const handleAddToWishlist = async (productId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      localStorage.setItem('redirectAfterLogin', JSON.stringify({ action: 'addToWishlist', productId }))
      setLoginPromptType('wishlist')
      setShowLoginPrompt(true)
      return
    }
    try {
      await addToWishlist(productId)
      showNotification('Product added to wishlist!')
    } catch (error) {
      console.error('Wishlist error:', error)
      showNotification('Failed to add to wishlist', 'error')
    }
  }



  if (loading) {
    return (
      <div className="bg-background min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="bg-background min-h-screen flex flex-col font-sans">
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b">
        <div className="px-4 md:px-10 lg:px-20 mx-auto">
          <Navbar showSearch={true} />
        </div>
      </div>

      {/* Premium Notification Toast */}
      {notification.show && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 rounded-full shadow-2xl backdrop-blur-md border ${
          notification.type === 'success' 
            ? 'bg-green-500/90 border-green-400 text-white shadow-green-500/20' 
            : 'bg-red-500/90 border-red-400 text-white shadow-red-500/20'
        } font-medium flex items-center gap-3 animate-slide-up`}>
          <span className="flex-shrink-0">
            {notification.type === 'success' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            )}
          </span>
          {notification.message}
        </div>
      )}

      <main className="flex-1 px-4 md:px-10 lg:px-20 mx-auto py-12 w-full max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Filters Sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0 lg:sticky lg:top-32 z-20">
            <div className="bg-card rounded-xl p-6 border shadow-sm">
              <h3 className="font-semibold text-lg mb-4 text-foreground">Filters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Artist</label>
                  <select
                    value={selectedArtist}
                    onChange={(e) => setSelectedArtist(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                  >
                    <option value="">All Artists</option>
                    {artists.map(artist => (
                      <option key={artist.id} value={artist.id}>{artist.artist_name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1 w-full">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{paginatedProducts.length}</span> of <span className="font-medium text-foreground">{filteredProducts.length}</span> products
              </p>
              {totalPages > 1 && (
                <p className="text-sm text-muted-foreground">
                  Page {safePage} of {totalPages}
                </p>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-secondary/30 rounded-xl border border-dashed">
                <svg className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="text-lg font-medium text-foreground mb-1">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filter to find what you're looking for.</p>
                {(searchParams.get('search') || selectedArtist) && (
                  <Button 
                    variant="outline" 
                    className="mt-6"
                    onClick={() => {
                      setSelectedArtist('');
                      // You'd typically also want to clear the search param here, but for simplicity we rely on the Navbar or manual clear
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {paginatedProducts.map(product => {
                  return (
                  <div key={product.id} className="group flex flex-col bg-card rounded-xl overflow-hidden border hover:shadow-lg transition-all duration-300">
                    <div 
                      className="relative aspect-[4/3] bg-secondary overflow-hidden cursor-pointer"
                      onClick={() => {
                        setSelectedProduct(product)
                        setShowProductModal(true)
                      }}
                    >
                      <img
                        src={formatImageUrl(product.image)}
                        alt={product.product_name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                      />
                      
                      {/* Hover Actions */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4 backdrop-blur-[2px]">
                        <Button 
                          variant="secondary" 
                          size="icon" 
                          className="h-10 w-10 rounded-full bg-background hover:bg-background/90 text-foreground shadow-sm"
                          onClick={(e) => handleAddToWishlist(product.id, e)}
                        >
                          <svg className={`h-5 w-5 ${wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'fill-destructive text-destructive' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.318a4.5 4.5 0 010-6.364z" />
                          </svg>
                          <span className="sr-only">Add to wishlist</span>
                        </Button>
                        <Button 
                          className="rounded-full shadow-sm"
                          disabled={product.quantity <= 0}
                          onClick={(e) => handleAddToCart(product.id, e)}
                        >
                          {product.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </Button>
                      </div>

                      {/* Stock Badges */}
                      {product.quantity <= 0 ? (
                        <div className="absolute top-3 right-3">
                          <Badge variant="destructive" className="shadow-sm">Out of Stock</Badge>
                        </div>
                      ) : product.quantity <= 5 ? (
                        <div className="absolute top-3 right-3">
                          <Badge variant="secondary" className="shadow-sm bg-yellow-500 hover:bg-yellow-600 text-white border-transparent">Low Stock</Badge>
                        </div>
                      ) : null}
                    </div>
                    
                    <div className="p-5 flex flex-col flex-grow">
                      <div className="mb-2">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{product.artist_name}</p>
                        <h3 
                          className="font-semibold text-foreground text-base line-clamp-1 cursor-pointer hover:text-primary transition-colors"
                          onClick={() => {
                            setSelectedProduct(product)
                            setShowProductModal(true)
                          }}
                        >
                          {product.product_name}
                        </h3>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-grow">
                        {product.description || product.product_description}
                      </p>
                      
                      <div className="mt-auto flex items-center justify-between">
                        <p className="font-bold text-lg text-foreground">
                          ₱{product.price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                  )
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12 mb-4">
                <Button
                  variant="outline"
                  onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  disabled={safePage <= 1}
                >
                  Previous
                </Button>

                <div className="hidden sm:flex gap-2">
                  {getPageNumbers().map((page, idx) =>
                    page === 'ellipsis' ? (
                      <span key={`ellipsis-${idx}`} className="px-2 flex items-center text-muted-foreground">…</span>
                    ) : (
                      <Button
                        key={page}
                        variant={safePage === page ? 'primary' : 'outline'}
                        className="w-10 h-10 p-0"
                        onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                      >
                        {page}
                      </Button>
                    )
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  disabled={safePage >= totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Product Modal */}
      {showProductModal && selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isOpen={showProductModal}
          onClose={() => {
            setShowProductModal(false)
            setSelectedProduct(null)
          }}
        />
      )}

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <Button
          size="icon"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 shadow-xl rounded-full z-40 animate-fade-in"
          aria-label="Scroll to top"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </Button>
      )}

      {/* Login Prompt Modal */}
      <Modal 
        isOpen={showLoginPrompt} 
        onClose={() => setShowLoginPrompt(false)}
        title={loginPromptType === 'wishlist' ? 'Log in to Like Items' : 'Log in to Add to Cart'}
        description={loginPromptType === 'wishlist'
          ? 'You need to be logged in to like items and add them to your wishlist.'
          : 'You need to be logged in to add items to your cart.'}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)}>Cancel</Button>
            <Button onClick={() => navigate('/login')}>Log In</Button>
          </>
        }
      >
        <div className="py-2"></div>
      </Modal>
    </div>
  )
}

export default Shop
