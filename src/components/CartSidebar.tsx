import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatImageUrl } from '../utils/image'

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
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={onClose}></div>
      <div className="fixed top-0 right-0 h-screen w-80 md:w-96 bg-white shadow-lg z-50 transform transition-transform duration-300 flex flex-col">
          <div className="p-4 border-b flex justify-between items-center bg-dark-purple text-white">
            <h2 className="text-xl font-lilita">Your Cart</h2>
            <button onClick={onClose} className="hover:text-light-purple transition-colors">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="p-4 overflow-y-auto flex-1 bg-gray-50">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <svg className="w-20 h-20 mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p className="font-outfit text-lg font-medium">Your cart is feeling light</p>
                <p className="font-outfit text-sm mt-1">Time to add some amazing art!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map(item => (
                  <div key={item.id} className="relative bg-white rounded-xl p-3 flex gap-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
                    <img
                      src={formatImageUrl(item.image || item.image_url)}
                      alt={item.product_name}
                      className="w-24 h-24 object-cover rounded-lg border border-gray-100 group-hover:scale-[1.02] transition-transform duration-200"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/img/avatar-placeholder.png'; }}
                    />
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="font-outfit font-bold text-base text-dark-purple line-clamp-1">{item.product_name}</h4>
                        <p className="font-outfit text-xs text-gray-500 mt-0.5">{item.artist_name || 'Creative Artist'}</p>
                        {item.variant_name && (
                          <span className="inline-block px-2 py-0.5 bg-purple bg-opacity-10 text-purple text-xs rounded-full mt-1 font-medium">
                            {item.variant_name}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between mt-3">
                        <p className="font-outfit font-bold text-purple text-lg">₱{item.price.toFixed(2)}</p>
                        
                        <div className="flex items-center gap-3 bg-gray-50 px-2 py-1 rounded-full border border-gray-200">
                          <button
                            onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                            className="w-7 h-7 rounded-full text-dark-purple hover:bg-white hover:shadow-sm flex items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                            disabled={item.quantity <= 1}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/></svg>
                          </button>
                          <span className="text-sm font-outfit font-medium w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                            className="w-7 h-7 rounded-full text-dark-purple hover:bg-white hover:shadow-sm flex items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                            disabled={item.quantity >= (item.stock || 99)}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(item.product_id)}
                      className="absolute top-4 right-4 text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200"
                      title="Remove item"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-4 border-t bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <span className="font-lilita text-dark-purple text-lg">Total:</span>
                <span className="font-lilita text-purple text-xl">₱{total.toFixed(2)}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-purple text-white py-3 rounded-full font-lilita text-lg hover:bg-dark-purple transition-colors"
              >
                CHECKOUT
              </button>
            </div>
          )}
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-xl">
            <h2 className="font-lilita text-2xl text-dark-purple mb-4 text-center">
              Log in to Check out
            </h2>
            <p className="text-gray-600 mb-6 text-center">
              You need to be logged in to proceed with your purchase.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-full font-lilita hover:bg-gray-50 transition-colors"
              >
                CANCEL
              </button>
              <button
                onClick={handleLoginRedirect}
                className="flex-1 px-6 py-3 bg-purple text-white rounded-full font-lilita hover:bg-dark-purple transition-colors"
              >
                LOG IN
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CartSidebar
