import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const Checkout = ({ user, cart, setCart }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [formData, setFormData] = useState({ firstName: '', lastName: '', address: '', pincode: '', phoneNumber: '', email: '', paymentMethod: '' })
  const [pincodeError, setPincodeError] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [cartItems, setCartItems] = useState([])

  // ROLE PROTECTION - Only CUSTOMER can checkout
  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'CUSTOMER') {
      alert('Access denied! Only customers can checkout.')
      navigate('/role-selection')
    }
  }, [navigate])

  useEffect(() => {
    if (location.state?.cartItems) setCartItems(location.state.cartItems)
    else if (cart) setCartItems(cart)
  }, [location, cart])

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0)
  const userId = localStorage.getItem('userId')

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'pincode') {
      const numericValue = value.replace(/[^0-9]/g, '')
      setFormData({ ...formData, [name]: numericValue })
      setPincodeError(numericValue && numericValue.length !== 6 ? 'Pincode must be 6 digits' : '')
    } else setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.pincode.length !== 6) { setPincodeError('Please enter a valid 6-digit pincode'); return }
    if (!formData.paymentMethod) { alert('Please select a payment method'); return }

    setLoading(true)
    const orderData = {
      userId: userId ? parseInt(userId) : null,
      customerName: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      shippingAddress: formData.address,
      pincode: formData.pincode,
      paymentMethod: formData.paymentMethod,
      totalAmount: totalAmount,
      items: cartItems.map(item => ({ productId: item.id, productName: item.name, quantity: item.quantity || 1, price: item.price, artisan: item.artisan, imageUrl: item.image }))
    }

    try {
      const response = await fetch('http://localhost:8081/orders/place', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData)
      })
      if (response.ok) {
        const savedOrder = await response.json()
        setOrderId(savedOrder.id)
        if (userId) await fetch(`http://localhost:8081/cart/clear/${userId}`, { method: 'DELETE' })
        if (setCart) setCart([])
        setShowSuccess(true)
        setTimeout(() => navigate('/customer-home'), 4000)
      } else alert('Failed to place order')
    } catch (error) {
      alert('Network error. Please try again.')
    } finally { setLoading(false) }
  }

  if (showSuccess) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'linear-gradient(135deg, var(--dark-brown), var(--primary-brown))' }}>
        <div style={{ background: 'white', padding: '60px', borderRadius: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem' }}>🎉</div>
          <h2>Order Confirmed Successfully!</h2>
          {orderId && <p>Order ID: #{orderId}</p>}
          <p>Thank you for supporting tribal artisans!</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={cartItems} showBack={true} showCart={false} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '50px', color: 'var(--dark-brown)' }}>Checkout</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '50px' }}>
          <form onSubmit={handleSubmit} style={{ background: 'white', padding: '40px', borderRadius: '20px' }}>
            <h3>Shipping Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <input type="text" name="firstName" placeholder="First Name" onChange={handleChange} required />
              <input type="text" name="lastName" placeholder="Last Name" onChange={handleChange} required />
            </div>
            <input type="email" name="email" placeholder="Email" onChange={handleChange} required style={{ width: '100%', marginTop: '15px' }} />
            <input type="tel" name="phoneNumber" placeholder="Phone Number" onChange={handleChange} required style={{ width: '100%', marginTop: '15px' }} />
            <textarea name="address" placeholder="Address" onChange={handleChange} rows="3" required style={{ width: '100%', marginTop: '15px' }} />
            <input type="text" name="pincode" placeholder="Pincode (6 digits)" maxLength="6" onChange={handleChange} required style={{ width: '100%', marginTop: '15px', borderColor: pincodeError ? 'red' : '' }} />
            {pincodeError && <div style={{ color: 'red' }}>{pincodeError}</div>}
            <h4 style={{ marginTop: '20px' }}>Payment Method</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {['credit-card', 'paypal', 'upi', 'cod'].map(method => (
                <div key={method} onClick={() => setFormData({ ...formData, paymentMethod: method })} style={{ padding: '10px', border: formData.paymentMethod === method ? '2px solid var(--primary-brown)' : '2px solid var(--light-brown)', borderRadius: '8px', textAlign: 'center', cursor: 'pointer' }}>
                  {method === 'credit-card' && '💳 Credit Card'}
                  {method === 'paypal' && '📱 PayPal'}
                  {method === 'upi' && '📲 UPI'}
                  {method === 'cod' && '💰 Cash on Delivery'}
                </div>
              ))}
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }} disabled={loading || !formData.paymentMethod}>{loading ? 'Processing...' : `Place Order - Rs.${totalAmount}`}</button>
          </form>
          <div style={{ background: 'white', padding: '35px', borderRadius: '16px', position: 'sticky', top: '120px' }}>
            <h3>Order Summary</h3>
            {cartItems.map((item, index) => (<div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}><span>{item.name}</span><span>Rs.{item.price * (item.quantity || 1)}</span></div>))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 'bold', marginTop: '20px' }}><span>Total:</span><span>Rs.{totalAmount}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout