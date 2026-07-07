import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Product } from '../types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import ProductModal from '../components/ProductModal'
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

  const getStockBadge = (quantity: number): { text: string; className: string } | null => {
    if (quantity <= 0) return { text: 'Out of Stock', className: 'bg-red-500 text-white' }
    if (quantity <= 5) return { text: 'Low Stock', className: 'bg-yellow-500 text-white' }
    return null // Don't show badge for normal stock levels
  }

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: '', type: 'success' }), 3000)
  }

  const handleAddToCart = async (productId: number) => {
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

  const handleAddToWishlist = async (productId: number) => {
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
      <div className="bg-bg-color min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple"></div>
      </div>
    )
  }

  return (
    <div className="bg-bg-color min-h-screen relative overflow-x-clip">
      {/* Background decorations */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-0 w-1/6 hidden lg:block animate-float">
          <img
            src="/img/bubber.png"
            alt="Decoration"
            className="w-full opacity-40 -scale-x-100"
          />
        </div>
        <div className="absolute top-[500px] left-0 w-1/6 hidden lg:block animate-float">
          <img
            src="/img/blubber.png"
            alt="Decoration"
            className="w-full opacity-40 -scale-x-100"
          />
        </div>
        <div className="absolute top-[1000px] right-0 w-1/6 hidden lg:block animate-float">
          <img
            src="/img/bubber.png"
            alt="Decoration"
            className="w-full opacity-30 -scale-x-100"
          />
        </div>
      </div>

      <div className="relative z-10">
        <div className="sticky top-0 z-30 bg-bg-color/95 backdrop-blur-md shadow-sm py-2">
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
        } font-outfit font-medium flex items-center gap-3 animate-slide-up`}>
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

      <main className="px-4 md:px-10 lg:px-20 mx-auto py-6">
        <div className="flex gap-6 items-start">
          {/* Filters Sidebar */}
          <div className="hidden lg:block w-64 flex-shrink-0 sticky top-48 z-20 self-start">
            <div className="bg-white rounded-xl p-6 shadow-md border border-purple/10">
              <h3 className="font-poetsen text-dark-purple text-xl mb-4">Filters</h3>
              
              <div className="mb-4">
                <label className="block font-outfit text-dark-purple font-semibold mb-2">Artist</label>
                <select
                  value={selectedArtist}
                  onChange={(e) => setSelectedArtist(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-dark-purple rounded-lg focus:outline-none focus:ring-2 focus:ring-purple font-outfit"
                >
                  <option value="">All Artists</option>
                  {artists.map(artist => (
                    <option key={artist.id} value={artist.id}>{artist.artist_name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-6 flex items-center justify-between">
              <p className="font-outfit text-dark-purple">
                Showing {paginatedProducts.length} of {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
              </p>
              {totalPages > 1 && (
                <p className="font-outfit text-dark-purple text-sm opacity-70">
                  Page {safePage} of {totalPages}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-5">
              {paginatedProducts.map(product => {
                const stockBadge = getStockBadge(product.quantity)
                return (
                <div key={product.id} className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl border border-purple/10 hover:border-purple/30 transition-all duration-300 flex flex-col">
                  <div 
                    className="aspect-square bg-gray-100 relative overflow-hidden cursor-pointer"
                    onClick={() => {
                      setSelectedProduct(product)
                      setShowProductModal(true)
                    }}
                  >
                    <img
                      src={formatImageUrl(product.image)}
                      alt={product.product_name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                    />
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-darkest-purple/0 group-hover:bg-darkest-purple/20 transition-colors duration-300 flex items-center justify-center">
                      <span className="font-outfit text-white text-sm font-semibold bg-purple/80 px-4 py-2 rounded-full opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 backdrop-blur-sm">
                        Quick View
                      </span>
                    </div>
                    {/* Stock badge */}
                    {stockBadge && (
                      <span className={`absolute top-2 right-2 ${stockBadge.className} text-xs font-outfit font-semibold px-2.5 py-1 rounded-full shadow-sm`}>
                        {stockBadge.text}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <h3 
                      className="font-outfit font-bold text-dark-purple text-lg mb-1 truncate cursor-pointer hover:text-purple transition-colors"
                      onClick={() => {
                        setSelectedProduct(product)
                        setShowProductModal(true)
                      }}
                    >
                      {product.product_name}
                    </h3>
                    <p className="font-outfit text-sm text-purple/70 mb-2">{product.artist_name}</p>
                    <p className="font-outfit text-dark-purple font-bold text-xl mb-2">
                      ₱{product.price.toFixed(2)}
                    </p>
                    <p className="font-outfit text-sm text-gray-600 mb-4 line-clamp-2 flex-grow">
                      {product.description || product.product_description}
                    </p>
                    <div className="mt-auto">
                      {product.quantity > 0 ? (
                        <div className="flex gap-2 items-center mt-2">
                          <button
                            onClick={() => handleAddToCart(product.id)}
                            className="flex-1 bg-purple text-white font-outfit py-2.5 px-4 rounded-full hover:bg-dark-purple hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md hover:shadow-lg text-sm font-semibold flex items-center justify-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                            Add to Cart
                          </button>
                          <button
                            onClick={() => handleAddToWishlist(product.id)}
                            className={`p-2.5 border-2 rounded-full transition-all flex-shrink-0 hover:scale-110 active:scale-95 ${
                              wishlist.some(item => Number(item.product_id) === Number(product.id))
                                ? 'bg-red-50 text-red-500 border-red-200'
                                : 'bg-white text-gray-400 border-gray-200 hover:text-red-400 hover:border-red-200 hover:bg-red-50/50'
                            }`}
                            title={wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'In Wishlist' : 'Add to Wishlist'}
                          >
                            <svg 
                              className="h-5 w-5" 
                              fill={wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'currentColor' : 'none'}
                              viewBox="0 0 24 24" 
                              stroke="currentColor"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.318a4.5 4.5 0 010-6.364z" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button disabled className="w-full mt-2 bg-gray-100 text-gray-400 font-outfit py-2.5 px-4 rounded-full cursor-not-allowed text-sm font-medium border border-gray-200">
                          Out of Stock
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                )
              })}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="font-poetsen text-dark-purple text-2xl">No products found</p>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10 mb-4">
                <button
                  onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  disabled={safePage <= 1}
                  className="px-4 py-2 rounded-full font-outfit text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-white/60 text-dark-purple hover:bg-purple hover:text-white border border-purple/20"
                >
                  ← Prev
                </button>

                {getPageNumbers().map((page, idx) =>
                  page === 'ellipsis' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 font-outfit text-dark-purple/50">…</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                      className={`w-10 h-10 rounded-full font-outfit text-sm font-semibold transition-all duration-200 ${
                        safePage === page
                          ? 'bg-purple text-white shadow-md shadow-purple/30'
                          : 'bg-white/60 text-dark-purple hover:bg-purple/10 border border-purple/20'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  disabled={safePage >= totalPages}
                  className="px-4 py-2 rounded-full font-outfit text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-white/60 text-dark-purple hover:bg-purple hover:text-white border border-purple/20"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={showProductModal}
        onClose={() => {
          setShowProductModal(false)
          setSelectedProduct(null)
        }}
      />

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 left-8 bg-purple text-white p-4 rounded-full shadow-lg hover:bg-dark-purple transition-all duration-300 z-50 animate-fade-in"
          aria-label="Scroll to top"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] animate-fade-in">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-xl">
            <h2 className="font-lilita text-2xl text-dark-purple mb-4 text-center">
              {loginPromptType === 'wishlist' ? 'Log in to Like Items' : 'Log in to Add to Cart'}
            </h2>
            <p className="text-gray-600 mb-6 text-center font-outfit">
              {loginPromptType === 'wishlist'
                ? 'You need to be logged in to like items and add them to your wishlist.'
                : 'You need to be logged in to add items to your cart.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-full font-lilita hover:bg-gray-50 transition-colors"
              >
                CANCEL
              </button>
              <button
                onClick={() => navigate('/login')}
                className="flex-1 px-6 py-3 bg-purple text-white rounded-full font-lilita hover:bg-dark-purple transition-colors"
              >
                LOG IN
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

export default Shop
