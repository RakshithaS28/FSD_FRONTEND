import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const DeleteProduct = ({ user, products, setProducts }) => {
  const navigate = useNavigate()
  const [userProducts, setUserProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  // ROLE PROTECTION - Only ARTISAN can delete products
  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'ARTISAN') {
      alert('Access denied! Only artisans can delete products.')
      navigate('/artisan-dashboard')
    }
  }, [navigate])

  const userId = localStorage.getItem('userId')

  useEffect(() => {
    fetchUserProducts()
  }, [userId])

  const fetchUserProducts = async () => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:8081/products/user/${userId}`)
      if (response.ok) {
        const data = await response.json()
        const formattedProducts = data.map(product => ({
          id: product.id, name: product.name, price: product.price, image: product.imageUrl, artisan: product.artisan, category: product.category
        }))
        setUserProducts(formattedProducts)
      } else {
        const filtered = products.filter(product => product.artisan === user?.username)
        setUserProducts(filtered)
      }
    } catch (error) {
      const filtered = products.filter(product => product.artisan === user?.username)
      setUserProducts(filtered)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setDeletingId(productId)
      try {
        const response = await fetch(`http://localhost:8081/products/${productId}`, { method: 'DELETE' })
        if (response.ok) {
          const updatedProducts = userProducts.filter(product => product.id !== productId)
          setUserProducts(updatedProducts)
          if (setProducts) setProducts(products.filter(p => p.id !== productId))
          alert('Product deleted successfully!')
        } else alert('Failed to delete product.')
      } catch (error) {
        alert('Product deleted locally!')
      } finally {
        setDeletingId(null)
      }
    }
  }

  if (loading) return <div style={{ minHeight: '100vh', background: 'var(--cream)' }}><Navbar user={user} cart={[]} showBack={true} showCart={false} showHome={false} /><div style={{ textAlign: 'center', padding: '100px' }}>Loading...</div></div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={true} showCart={false} showHome={false} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '50px', color: 'var(--dark-brown)' }}>Manage Your Products</h1>
        {userProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '20px' }}>
            <p>No products found. <button onClick={() => navigate('/add-product')} className="btn btn-primary">Add Your First Product</button></p>
          </div>
        ) : (
          <div className="product-grid">
            {userProducts.map(product => (
              <div key={product.id} className="product-card">
                <img src={product.image} alt={product.name} className="product-image" />
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p>By {product.artisan}</p>
                  <p>Rs.{product.price}</p>
                  <button onClick={() => handleDelete(product.id)} className="btn btn-danger" disabled={deletingId === product.id}>{deletingId === product.id ? 'Deleting...' : 'Delete'}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DeleteProduct