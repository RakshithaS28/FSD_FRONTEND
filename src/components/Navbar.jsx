import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import NotificationBell from './NotificationBell'

const Navbar = ({ user, cart, showBack = false, showCart = true, showHome = true }) => {
  const navigate = useNavigate()
  const [cartCount, setCartCount] = useState(0)
  const [userId, setUserId] = useState(null)

  // Get userId from localStorage or user prop
  useEffect(() => {
    if (user && user.id) {
      setUserId(user.id)
    } else {
      const storedUserId = localStorage.getItem('userId')
      if (storedUserId) {
        setUserId(parseInt(storedUserId))
      }
    }
  }, [user])

  // Fetch cart count from your backend
  useEffect(() => {
    const fetchCartCount = async () => {
      if (userId && showCart) {
        try {
          const response = await fetch(`http://localhost:8081/cart/${userId}`)
          if (response.ok) {
            const cartItems = await response.json()
            setCartCount(cartItems.length)
          } else {
            setCartCount(0)
          }
        } catch (error) {
          console.error('Error fetching cart count:', error)
          setCartCount(0)
        }
      }
    }

    fetchCartCount()
  }, [userId, showCart, cart])

  // Get user role to show/hide specific links
  const userRole = localStorage.getItem('userRole')

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {showBack && (
          <button 
            onClick={() => navigate(-1)}
            className="btn btn-secondary"
          >
            ← Back
          </button>
        )}
        <Link to="/customer-home" className="nav-brand">
          🎪 Tribal Crafts
        </Link>
      </div>
      
      <div className="nav-links">
        {showHome && (
          <Link to="/customer-home" className="nav-link">
            🏠 Home
          </Link>
        )}
        
        {/* My Orders Link - Only for Customers */}
        {userRole === 'CUSTOMER' && (
          <Link to="/order-history" className="nav-link">
            📋 My Orders
          </Link>
        )}
        
        {/* Artisan Dashboard Link - Only for Artisans */}
        {userRole === 'ARTISAN' && (
          <Link to="/artisan-dashboard" className="nav-link">
            🎨 Dashboard
          </Link>
        )}
        
        {/* Admin Dashboard Link - Only for Admins */}
        {userRole === 'ADMIN' && (
          <Link to="/admin-dashboard" className="nav-link">
            ⚙️ Admin
          </Link>
        )}
        
        {/* Consultant Dashboard Link - Only for Consultants */}
        {userRole === 'CONSULTANT' && (
          <Link to="/consultant-dashboard" className="nav-link">
            📚 Consultant
          </Link>
        )}
        
        {/* Notification Bell */}
        <NotificationBell />
        
        {showCart && userRole === 'CUSTOMER' && (
          <Link to="/cart" className="nav-link">
            🛒 Cart ({cartCount})
          </Link>
        )}
        
        {user && (
          <span className="nav-link" style={{ background: 'rgba(255,255,255,0.2)' }}>
            👋 {user.username}
          </span>
        )}
        
        <button 
          onClick={() => {
            localStorage.removeItem('token')
            localStorage.removeItem('userId')
            localStorage.removeItem('userRole')
            localStorage.removeItem('username')
            localStorage.removeItem('userEmail')
            navigate('/login')
          }}
          className="btn btn-secondary"
        >
          🚪 Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar