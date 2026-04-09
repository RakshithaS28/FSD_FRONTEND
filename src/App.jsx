// src/App.jsx

import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { NotificationProvider } from './contexts/NotificationContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import RoleSelection from './pages/RoleSelection'
import CustomerHome from './pages/CustomerHome'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ArtisanDashboard from './pages/ArtisanDashboard'
import AddProduct from './pages/AddProduct'
import DeleteProduct from './pages/DeleteProduct'
import AdminDashboard from './pages/AdminDashboard'
import ConsultantDashboard from './pages/ConsultantDashboard'
import Notifications from './pages/Notifications'
import EditProduct from './pages/EditProduct'  // ← ADD THIS IMPORT
import { initialProducts } from './data/products'
import './styles/App.css'
import OrderHistory from './pages/OrderHistory'

function App() {
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState([])
  const [products, setProducts] = useState(initialProducts)
  const [loading, setLoading] = useState(true)

  // Fetch products from backend
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:8081/products')
      if (response.ok) {
        const data = await response.json()
        if (data && data.length > 0) {
          // Use backend products if available
          const formattedProducts = data.map(product => ({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.imageUrl,
            artisan: product.artisan,
            description: product.description,
            category: product.category,
            rating: product.rating || 0,
            reviews: product.reviews || 0
          }))
          setProducts(formattedProducts)
        } else {
          // If backend returns empty, use initial products
          console.log('No products in backend, using local products')
          setProducts(initialProducts)
        }
      } else {
        // If backend fails, use initial products
        console.log('Backend not reachable, using local products')
        setProducts(initialProducts)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      // Use local products as fallback
      setProducts(initialProducts)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'var(--cream)'
      }}>
        <p>Loading Tribal Crafts...</p>
      </div>
    )
  }

  return (
    <NotificationProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/role-selection" element={<RoleSelection setUser={setUser} />} />
            <Route path="/customer-home" element={<CustomerHome user={user} cart={cart} setCart={setCart} products={products} />} />
            <Route path="/product/:id" element={<ProductDetail user={user} cart={cart} setCart={setCart} products={products} />} />
            <Route path="/cart" element={<Cart user={user} cart={cart} setCart={setCart} />} />
            <Route path="/checkout" element={<Checkout user={user} cart={cart} setCart={setCart} />} />
            <Route path="/artisan-dashboard" element={<ArtisanDashboard user={user} />} />
            <Route path="/add-product" element={<AddProduct user={user} setProducts={setProducts} products={products} />} />
            <Route path="/delete-product" element={<DeleteProduct user={user} products={products} setProducts={setProducts} />} />
            <Route path="/admin-dashboard" element={<AdminDashboard user={user} />} />
            <Route path="/consultant-dashboard" element={<ConsultantDashboard user={user} />} />
            <Route path="/notifications" element={<Notifications user={user} />} />
            {/* ADD THIS ROUTE */}
            <Route path="/edit-product/:id" element={<EditProduct user={user} setProducts={setProducts} products={products} />} />
            <Route path="/order-history" element={<OrderHistory user={user} />} />
          </Routes>
        </div>
      </Router>
    </NotificationProvider>
  )
}

export default App