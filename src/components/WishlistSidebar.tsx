import { useCart } from '../context/CartContext'
import { formatImageUrl } from '../utils/image'
import { Button } from './ui/Button'

interface WishlistSidebarProps {
  isOpen: boolean
  onClose: () => void
}

const WishlistSidebar = ({ isOpen, onClose }: WishlistSidebarProps) => {
  const { wishlist, removeFromWishlist, moveToCart } = useCart()

  const handleMoveToCart = async (productId: number) => {
    try {
      await moveToCart(productId)
    } catch (error) {
      console.error('Failed to move to cart:', error)
    }
  }

  const handleRemoveFromWishlist = async (productId: number) => {
    try {
      await removeFromWishlist(productId)
    } catch (error) {
      console.error('Failed to remove from wishlist:', error)
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-opacity" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-background shadow-2xl border-l sm:max-w-sm animate-slide-in-right flex flex-col h-[100dvh]">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold tracking-tight">Your Wishlist</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="sr-only">Close wishlist</span>
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {wishlist.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
              <svg className="h-16 w-16 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.318a4.5 4.5 0 010-6.364z" />
              </svg>
              <div className="text-center">
                <p className="text-lg font-medium text-foreground">Your wishlist is empty</p>
                <p className="text-sm">Save items you love for later!</p>
              </div>
            </div>
          ) : (
            <ul className="space-y-6">
              {wishlist.map(item => (
                <li key={item.id} className="flex gap-4 p-4 border rounded-lg bg-card">
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border">
                    <img
                      src={formatImageUrl(item.image || item.image_url)}
                      alt={item.product_name}
                      className="h-full w-full object-cover object-center"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                    />
                  </div>

                  <div className="flex flex-1 flex-col">
                    <div>
                      <div className="flex justify-between text-base font-medium text-foreground">
                        <h3 className="line-clamp-1 text-sm"><a href="#">{item.product_name}</a></h3>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.artist_name || 'Artist'}</p>
                      <p className="mt-1 font-medium text-foreground">₱{item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Button size="sm" onClick={() => handleMoveToCart(item.product_id)} className="h-8 text-xs px-3">
                        Move to Cart
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleRemoveFromWishlist(item.product_id)} className="h-8 text-xs px-3 text-destructive border-destructive/30 hover:bg-destructive/10">
                        Remove
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}

export default WishlistSidebar
