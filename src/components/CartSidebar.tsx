import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatImageUrl } from '../utils/image'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

interface CartSidebarProps {
  isOpen: boolean
  onClose: () => void
}

const CartSidebar = ({ isOpen, onClose }: CartSidebarProps) => {
  const { cart, updateCartQuantity, removeFromCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const handleCheckout = () => {
    if (!user) {
      setShowLoginPrompt(true)
      return
    }
    onClose()
    navigate('/checkout')
  }

  const handleLoginRedirect = () => {
    setShowLoginPrompt(false)
    onClose()
    navigate('/login')
  }

  const handleQuantityChange = async (productId: number, newQuantity: number) => {
    if (newQuantity > 0) {
      try {
        await updateCartQuantity(productId, newQuantity)
      } catch (error) {
        const err = error as { message?: string }
        alert(err.message || 'Failed to update quantity')
      }
    }
  }

  const handleRemove = async (productId: number) => {
    await removeFromCart(productId)
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-opacity" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-background shadow-2xl border-l sm:max-w-sm animate-slide-in-right flex flex-col h-[100dvh]">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold tracking-tight">Your Cart</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="sr-only">Close cart</span>
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
              <svg className="h-16 w-16 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <div className="text-center">
                <p className="text-lg font-medium text-foreground">Your cart is empty</p>
                <p className="text-sm">Time to add some amazing art!</p>
              </div>
            </div>
          ) : (
            <ul className="space-y-6">
              {cart.map(item => (
                <li key={item.id} className="flex gap-4">
                  <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border">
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
                        <h3 className="line-clamp-1"><a href="#">{item.product_name}</a></h3>
                        <p className="ml-4 whitespace-nowrap">₱{item.price.toFixed(2)}</p>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{item.artist_name || 'Artist'}</p>
                      {item.variant_name && (
                        <p className="mt-1 text-xs font-medium text-primary bg-primary/10 inline-block px-2 py-0.5 rounded-sm">
                          {item.variant_name}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-1 items-end justify-between text-sm">
                      <div className="flex items-center rounded-md border bg-secondary/50">
                        <button
                          onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-2.5 py-1 text-muted-foreground hover:text-foreground disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                          disabled={item.quantity >= (item.stock || 99)}
                          className="px-2.5 py-1 text-muted-foreground hover:text-foreground disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex">
                        <button
                          type="button"
                          onClick={() => handleRemove(item.product_id)}
                          className="font-medium text-destructive hover:text-destructive/80 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t px-6 py-6 bg-secondary/30">
            <div className="flex justify-between text-base font-medium text-foreground mb-4">
              <p>Subtotal</p>
              <p>₱{total.toFixed(2)}</p>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground mb-6">
              Shipping and taxes calculated at checkout.
            </p>
            <Button className="w-full" size="lg" onClick={handleCheckout}>
              Checkout
            </Button>
            <div className="mt-6 flex justify-center text-center text-sm text-muted-foreground">
              <p>
                or{' '}
                <button
                  type="button"
                  className="font-medium text-primary hover:text-primary-hover"
                  onClick={onClose}
                >
                  Continue Shopping
                  <span aria-hidden="true"> &rarr;</span>
                </button>
              </p>
            </div>
          </div>
        )}
      </div>

      <Modal 
        isOpen={showLoginPrompt} 
        onClose={() => setShowLoginPrompt(false)}
        title="Log in to Checkout"
        description="You need to be logged in to proceed with your purchase."
        footer={
          <>
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)}>Cancel</Button>
            <Button onClick={handleLoginRedirect}>Log In</Button>
          </>
        }
      >
        <div className="py-2"></div>
      </Modal>
    </>
  )
}

export default CartSidebar
