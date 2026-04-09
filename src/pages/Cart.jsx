import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import CartItem from '../components/CartItem'
import '../styles/App.css'

const Cart = ({ user, cart, setCart }) => {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState(null)

  // ROLE PROTECTION - Only CUSTOMER can access cart
  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'CUSTOMER') {
      alert('Access denied! Only customers can access cart.')
      navigate('/role-selection')
    }
  }, [navigate])

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId')
    if (storedUserId) setUserId(parseInt(storedUserId))
  }, [])

  useEffect(() => {
    if (userId) fetchCart()
  }, [userId])

  const fetchCart = async () => {
    try {
      const response = await fetch(`http://localhost:8081/cart/${userId}`)
      if (response.ok) {
        const data = await response.json()
        const formattedCart = data.map(item => ({
          id: item.id, cartId: item.id, productId: item.productId, name: item.productName || 'Product',
          price: item.price || 0, image: item.imageUrl || '/images/placeholder.jpg', artisan: item.artisan || 'Tribal Artisan', quantity: item.quantity || 1
        }))
        setCartItems(formattedCart)
        if (setCart) setCart(formattedCart)
      }
    } catch (error) {
      if (cart && cart.length > 0) setCartItems(cart)
    } finally {
      setLoading(false)
    }
  }

  const removeFromCart = async (cartItemId) => {
    const updatedCart = cartItems.filter(item => item.cartId !== cartItemId && item.id !== cartItemId)
    setCartItems(updatedCart)
    if (setCart) setCart(updatedCart)
    try {
      await fetch(`http://localhost:8081/cart/${userId}/item/${cartItemId}`, { method: 'DELETE' })
    } catch (error) { console.error('Error removing item:', error) }
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0)

  if (loading) return <div style={{ minHeight: '100vh', background: 'var(--cream)' }}><Navbar user={user} cart={cartItems} showBack={true} showCart={false} /><div style={{ textAlign: 'center', padding: '100px' }}>Loading...</div></div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={cartItems} showBack={true} showCart={false} />
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', margin: '50px 0 40px 0', color: 'var(--dark-brown)' }}>Your Shopping Cart</h1>
        {cartItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '100px 20px', background: 'white', borderRadius: '20px' }}>
            <p>Your cart is empty</p>
            <button onClick={() => navigate('/customer-home')} className="btn btn-primary">Discover Products</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '50px' }}>
            <div>{cartItems.map((item) => (<CartItem key={item.cartId || item.id} item={item} onRemove={removeFromCart} />))}</div>
            <div style={{ background: 'white', padding: '35px', borderRadius: '16px', position: 'sticky', top: '120px' }}>
              <h3>Order Summary</h3>
              {cartItems.map((item, index) => (<div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}><span>{item.name}</span><span>Rs.{item.price * (item.quantity || 1)}</span></div>))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 'bold', marginTop: '20px' }}><span>Total:</span><span>Rs.{totalAmount.toFixed(2)}</span></div>
              <button onClick={() => navigate('/checkout')} className="btn btn-primary" style={{ width: '100%', marginTop: '30px' }}>Proceed to Checkout</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart