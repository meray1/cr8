import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Product, ProductVariant } from '../types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatImageUrl } from '../utils/image'
import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import { Modal } from './ui/Modal'

interface ProductModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
}

const ProductModal = ({ product, isOpen, onClose }: ProductModalProps) => {
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState('')
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [loginPromptType, setLoginPromptType] = useState<'cart' | 'wishlist'>('cart')
  const navigate = useNavigate()
  const { addToCart, addToWishlist, wishlist } = useCart()
  const { user } = useAuth()

  const [prevProductId, setPrevProductId] = useState<number | null>(null)

  if (product && product.id !== prevProductId) {
    setPrevProductId(product.id)
    const defaultVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null
    setSelectedVariant(defaultVariant)
    setSelectedImage(defaultVariant ? formatImageUrl(defaultVariant.image) : formatImageUrl(product.image))
    setQuantity(1)
  }

  if (!isOpen || !product) return null

  const hasVariants = product.variants && product.variants.length > 1
  const currentVariant = selectedVariant ? {
    id: selectedVariant.id,
    name: selectedVariant.name,
    image: selectedVariant.image || product.image,
    price: selectedVariant.price !== null && selectedVariant.price !== undefined ? selectedVariant.price : product.price,
    quantity: selectedVariant.quantity !== null && selectedVariant.quantity !== undefined ? selectedVariant.quantity : product.quantity
  } : {
    id: 'base',
    name: 'Default',
    image: product.image,
    price: product.price,
    quantity: product.quantity
  }

  const handleAddToCart = async () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', JSON.stringify({ action: 'addToCart', productId: product.id, quantity, variantId: selectedVariant?.id }))
      setLoginPromptType('cart')
      setShowLoginPrompt(true)
      return
    }
    try {
      const variantId = selectedVariant?.id && typeof selectedVariant.id === 'number' ? selectedVariant.id : undefined
      await addToCart(product.id, quantity, variantId)
      onClose()
    } catch (error) {
      const err = error as { message?: string }
      console.error('Failed to add to cart:', err)
      alert(err.message || 'Failed to add to cart')
    }
  }

  const handleAddToWishlist = async () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', JSON.stringify({ action: 'addToWishlist', productId: product.id }))
      setLoginPromptType('wishlist')
      setShowLoginPrompt(true)
      return
    }
    try {
      await addToWishlist(product.id)
    } catch (error) {
      console.error('Wishlist error:', error)
    }
  }

  const handleVariantSelect = (variant: ProductVariant) => {
    setSelectedVariant(variant)
    const variantImage = variant.image || product.image
    setSelectedImage(formatImageUrl(variantImage))
    setQuantity(1)
  }

  const increaseQuantity = () => {
    if (quantity < currentVariant.quantity) {
      setQuantity(quantity + 1)
    }
  }

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" onClick={onClose}>
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity" aria-hidden="true" />
        
        <div 
          className="relative z-50 w-full max-w-5xl max-h-[90vh] bg-card rounded-xl shadow-2xl overflow-y-auto animate-slide-up border" 
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 z-10 p-2 bg-background/50 hover:bg-background/80 backdrop-blur"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-foreground">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
            <span className="sr-only">Close</span>
          </button>

          <div className="p-0 sm:p-8">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Product Image */}
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto md:h-auto bg-secondary rounded-t-xl sm:rounded-xl overflow-hidden relative border shadow-sm">
                <img
                  src={selectedImage}
                  alt={product.product_name}
                  className="w-full h-full object-cover absolute inset-0"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                />
              </div>

              {/* Product Info */}
              <div className="w-full md:w-1/2 flex flex-col p-6 sm:p-0">
                <div className="mb-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">{product.artist_name}</p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">{product.product_name}</h2>
                </div>
                
                <div className="mt-4 flex items-end gap-3 flex-wrap">
                  <p className="text-3xl sm:text-4xl font-bold text-foreground">₱{currentVariant.price.toFixed(2)}</p>
                  <div className="mb-1">
                    {currentVariant.quantity > 0 ? (
                      <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200">In Stock: {currentVariant.quantity}</Badge>
                    ) : (
                      <Badge variant="destructive">Out of Stock</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-y py-6">
                  <p className="text-muted-foreground leading-relaxed text-base sm:text-lg">
                    {product.description || product.product_description}
                  </p>
                </div>

                {hasVariants && (
                  <div className="mt-6">
                    <div className="flex items-baseline gap-2 mb-3">
                      <p className="text-sm font-semibold text-foreground">Select Variant:</p>
                      <p className="text-sm font-medium text-muted-foreground">{currentVariant.name}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.variants?.map((variant) => (
                        <button
                          key={variant.id}
                          onClick={() => handleVariantSelect(variant)}
                          className={`relative p-1 rounded-lg transition-all duration-200 border-2 ${
                            selectedVariant?.id === variant.id 
                              ? 'border-primary shadow-sm scale-105' 
                              : 'border-transparent hover:border-border scale-100 opacity-80 hover:opacity-100'
                          }`}
                          title={variant.name}
                        >
                          <img
                            src={formatImageUrl(variant.image || product.image)}
                            alt={variant.name}
                            className="w-16 h-16 object-cover rounded-md"
                            onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentVariant.quantity > 0 && (
                  <div className="mt-8">
                    <label className="block text-sm font-semibold text-foreground mb-3">Quantity</label>
                    <div className="flex items-center gap-1 bg-secondary rounded-lg w-fit border shadow-sm">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={decreaseQuantity}
                        disabled={quantity <= 1}
                        className="h-12 w-12 rounded-lg"
                      >
                        -
                      </Button>
                      <span className="text-lg font-semibold w-12 text-center text-foreground">{quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={increaseQuantity}
                        disabled={quantity >= currentVariant.quantity}
                        className="h-12 w-12 rounded-lg"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                )}

                <div className="mt-8 flex gap-3 pb-6 sm:pb-0">
                  <Button
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={currentVariant.quantity <= 0}
                    className="flex-1 h-14 text-lg rounded-xl shadow-md"
                  >
                    {currentVariant.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </Button>
                  
                  <Button
                    variant={wishlist && wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'primary' : 'outline'}
                    size="icon"
                    onClick={handleAddToWishlist}
                    className={`h-14 w-14 rounded-xl shadow-sm ${wishlist && wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground border-transparent' : ''}`}
                    title={wishlist && wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'In Wishlist' : 'Add to Wishlist'}
                  >
                    <svg 
                      className={`h-6 w-6 ${wishlist && wishlist.some(item => Number(item.product_id) === Number(product.id)) ? 'fill-current' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </Button>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            {product.reviews && product.reviews.length > 0 && (
              <div className="mt-12 pt-10 border-t mx-6 sm:mx-0 pb-8 sm:pb-0">
                <h3 className="text-2xl font-bold text-foreground mb-6">Customer Reviews ({product.review_count || 0})</h3>
                
                {product.average_rating && Number(product.average_rating) > 0 && (
                  <div className="flex items-center gap-3 mb-8 bg-secondary/50 p-4 rounded-xl inline-flex border">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`h-6 w-6 ${
                            star <= Math.round(Number(product.average_rating) || 0) ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-lg font-semibold text-foreground">{Number(product.average_rating).toFixed(1)} out of 5</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                  {product.reviews.map((review) => (
                    <div key={review.id} className="bg-card border p-5 rounded-xl shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold text-sm">
                              {review.user_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground text-sm leading-none">{review.user_name}</p>
                              <p className="text-xs text-muted-foreground mt-1">{review.created_at}</p>
                            </div>
                          </div>
                          <div className="flex mb-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= review.rating ? 'text-yellow-400' : 'text-gray-200'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <p className="text-muted-foreground text-sm leading-relaxed">{review.comments}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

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
            <Button onClick={() => { setShowLoginPrompt(false); onClose(); navigate('/login') }}>Log In</Button>
          </>
        }
      >
        <div className="py-2"></div>
      </Modal>
    </>
  )
}

export default ProductModal
