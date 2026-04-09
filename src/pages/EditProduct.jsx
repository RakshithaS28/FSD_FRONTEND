import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const EditProduct = ({ user, setProducts, products }) => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Pottery & Clay',
    image: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fetchLoading, setFetchLoading] = useState(true)

  const userId = localStorage.getItem('userId')
  const userRole = localStorage.getItem('userRole')

  // Check if user is ARTISAN
  useEffect(() => {
    if (userRole && userRole !== 'ARTISAN') {
      alert('Access denied! Only artisans can edit products.')
      navigate('/artisan-dashboard')
    }
  }, [userRole, navigate])

  // Fetch product details
  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      const response = await fetch(`http://localhost:8081/products/${id}`)
      if (response.ok) {
        const product = await response.json()
        setFormData({
          name: product.name || '',
          price: product.price || '',
          description: product.description || '',
          category: product.category || 'Pottery & Clay',
          image: product.imageUrl || ''
        })
      } else {
        // Try to find in local products
        const localProduct = products.find(p => p.id === parseInt(id))
        if (localProduct) {
          setFormData({
            name: localProduct.name || '',
            price: localProduct.price || '',
            description: localProduct.description || '',
            category: localProduct.category || 'Pottery & Clay',
            image: localProduct.image || ''
          })
        }
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      setError('Failed to load product')
    } finally {
      setFetchLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const updatedProduct = {
      id: parseInt(id),
      name: formData.name,
      price: parseFloat(formData.price),
      imageUrl: formData.image,
      artisan: user?.username || 'Tribal Artisan',
      description: formData.description,
      category: formData.category,
      status: 'PENDING',  // Resubmit goes back to PENDING for consultant review
      userId: userId ? parseInt(userId) : null,
      updatedAt: new Date().toISOString()
    }

    try {
      // Update product via PUT request
      const response = await fetch(`http://localhost:8081/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      })

      if (response.ok) {
        const savedProduct = await response.json()
        
        // Update local products state
        if (setProducts) {
          const updatedProducts = products.map(p => 
            p.id === parseInt(id) ? savedProduct : p
          )
          setProducts(updatedProducts)
        }
        
        alert('Product updated and resubmitted for verification!')
        navigate('/artisan-dashboard')
      } else {
        const errorData = await response.text()
        setError('Failed to update product: ' + errorData)
      }
    } catch (error) {
      console.error('Error updating product:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const categories = ['Pottery & Clay', 'Weaving & Basketry', 'Wood Carving', 'Textiles & Weaving', 'Jewelry & Accessories', 'Musical Instruments', 'Metal Craft', 'Art & Decor']

  if (fetchLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
        <Navbar user={user} cart={[]} showBack={true} showCart={false} showHome={false} />
        <div style={{ textAlign: 'center', padding: '100px' }}>
          <p>Loading product...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={true} showCart={false} showHome={false} />
      
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
        <div style={{ background: 'white', padding: '50px', borderRadius: '20px', boxShadow: 'var(--shadow)' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--dark-brown)' }}>
            Edit & Resubmit Product
          </h1>
          
          {error && (
            <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product Image URL</label>
              <input type="url" name="image" value={formData.image} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Product Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange} required>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Price (Rs.)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} step="0.01" min="0" required />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4" required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Resubmitting...' : '📤 Resubmit for Verification'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditProduct