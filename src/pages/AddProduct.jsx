import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const AddProduct = ({ user, setProducts, products }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Pottery & Clay',
    image: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // ROLE PROTECTION - Only ARTISAN can add products
  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'ARTISAN') {
      alert('Access denied! Only artisans can add products.')
      navigate('/artisan-dashboard')
    }
  }, [navigate])

  const categories = ['Pottery & Clay', 'Weaving & Basketry', 'Wood Carving', 'Textiles & Weaving', 'Jewelry & Accessories', 'Musical Instruments', 'Metal Craft', 'Art & Decor']

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const userId = localStorage.getItem('userId')
    
    const newProduct = {
      name: formData.name,
      price: parseFloat(formData.price),
      imageUrl: formData.image,
      artisan: user?.username || 'Tribal Artisan',
      description: formData.description,
      category: formData.category,
      stock: 10,
      rating: 0,
      reviews: 0,
      userId: userId ? parseInt(userId) : null,
      status: 'PENDING'
    }

    try {
      const response = await fetch('http://localhost:8081/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      })

      if (response.ok) {
        const savedProduct = await response.json()
        setProducts([...products, savedProduct])
        alert('Product added successfully! Waiting for admin approval.')
        navigate('/artisan-dashboard')
      } else {
        setError('Failed to add product')
      }
    } catch (error) {
      setError('Network error. Please check if backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={true} showCart={false} showHome={false} />
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
        <div style={{ background: 'white', padding: '50px', borderRadius: '20px', boxShadow: 'var(--shadow)' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--dark-brown)' }}>Add New Tribal Craft</h1>
          {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Product Image URL</label><input type="url" name="image" value={formData.image} onChange={handleChange} required /></div>
            <div className="form-group"><label>Product Name</label><input type="text" name="name" value={formData.name} onChange={handleChange} required /></div>
            <div className="form-group"><label>Category</label><select name="category" value={formData.category} onChange={handleChange} required>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div className="form-group"><label>Price (Rs.)</label><input type="number" name="price" value={formData.price} onChange={handleChange} step="0.01" min="0" required /></div>
            <div className="form-group"><label>Description</label><textarea name="description" value={formData.description} onChange={handleChange} rows="4" required /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>{loading ? 'Adding Product...' : '🎨 Add Tribal Craft'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddProduct