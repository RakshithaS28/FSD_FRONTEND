import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const ProductDetail = ({ user, cart, setCart, products }) => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState(false)

  const userId = localStorage.getItem('userId')

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:8081/products/${id}`)
      if (response.ok) {
        const data = await response.json()
        const formattedProduct = {
          id: data.id,
          name: data.name,
          price: data.price,
          image: data.imageUrl,
          artisan: data.artisan,
          description: data.description,
          category: data.category,
          rating: data.rating || 0,
          reviews: data.reviews || 0
        }
        setProduct(formattedProduct)
      } else if (products && products.length > 0) {
        const foundProduct = products.find(p => p.id === parseInt(id))
        setProduct(foundProduct)
      } else {
        setProduct(null)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      if (products && products.length > 0) {
        const foundProduct = products.find(p => p.id === parseInt(id))
        setProduct(foundProduct)
      }
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async () => {
    if (!userId) {
      alert('Please login to add items to cart')
      navigate('/login')
      return
    }

    if (!product) {
      alert('Product not found')
      return
    }

    setAddingToCart(true)
    try {
      const cartItem = {
        userId: parseInt(userId),
        productId: product.id,
        quantity: 1,
        price: product.price,
        productName: product.name,
        artisan: product.artisan,
        imageUrl: product.image
      }

      const response = await fetch('http://localhost:8081/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cartItem)
      })

      if (response.ok) {
        const savedCartItem = await response.json()
        
        const newCartItem = {
          id: savedCartItem.id,
          cartId: savedCartItem.id,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          artisan: product.artisan,
          quantity: 1
        }
        
        if (setCart) {
          setCart(prevCart => [...prevCart, newCartItem])
        }
        
        alert(`${product.name} added to cart!`)
      } else {
        alert('Failed to add to cart. Please try again.')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      const fallbackItem = {
        id: Date.now(),
        cartId: Date.now(),
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        artisan: product.artisan,
        quantity: 1
      }
      if (setCart) {
        setCart(prevCart => [...prevCart, fallbackItem])
      }
      alert('Product added to cart locally!')
    } finally {
      setAddingToCart(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
        <Navbar user={user} cart={cart} showBack={true} showCart={true} />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '60vh',
          flexDirection: 'column'
        }}>
          <p>Loading product details...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
        <Navbar user={user} cart={cart} showBack={true} showCart={true} />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '60vh',
          flexDirection: 'column'
        }}>
          <h2 style={{ color: 'var(--dark-brown)', marginBottom: '20px' }}>Product not found</h2>
          <button onClick={() => navigate('/customer-home')} className="btn btn-primary">
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={cart} showBack={true} showCart={true} />
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'start' }}>
          <div>
            <img 
              src={product.image} 
              alt={product.name}
              style={{ 
                width: '100%', 
                borderRadius: '20px', 
                boxShadow: 'var(--shadow-lg)',
                transition: 'transform 0.3s ease'
              }}
              onError={(e) => {
                e.target.src = '/images/placeholder.jpg'
              }}
            />
          </div>
          
          <div style={{ padding: '40px', background: 'white', borderRadius: '20px', boxShadow: 'var(--shadow)' }}>
            <h1 style={{ 
              color: 'var(--dark-brown)', 
              fontSize: '2.5rem', 
              marginBottom: '20px',
              fontWeight: '300'
            }}>
              {product.name}
            </h1>
            
            <p style={{ 
              color: 'var(--secondary-brown)', 
              fontSize: '1.3rem',
              marginBottom: '20px'
            }}>
              Crafted by <strong>{product.artisan}</strong>
            </p>
            
            <div style={{
              background: 'var(--light-brown)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              textAlign: 'center'
            }}>
              <p style={{ 
                fontSize: '2.5rem', 
                color: 'var(--dark-brown)', 
                fontWeight: 'bold',
                margin: 0
              }}>
                Rs.{product.price}
              </p>
            </div>
            
            <div style={{ 
              fontSize: '1.2rem', 
              lineHeight: '1.8', 
              color: 'var(--text-dark)',
              marginBottom: '30px',
              padding: '25px',
              background: 'var(--cream)',
              borderRadius: '12px'
            }}>
              {product.description}
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, var(--cream), white)',
              padding: '25px',
              borderRadius: '12px',
              border: '2px solid var(--light-brown)',
              marginBottom: '30px'
            }}>
              <h4 style={{ marginBottom: '15px', color: 'var(--dark-brown)' }}>✨ Product Highlights</h4>
              <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
                <li>Handcrafted using traditional techniques</li>
                <li>Supports tribal communities directly</li>
                <li>Eco-friendly and sustainable materials</li>
                <li>Unique piece with cultural significance</li>
              </ul>
            </div>
            
            <button 
              onClick={addToCart}
              className="btn btn-primary"
              style={{ 
                padding: '20px 40px', 
                fontSize: '1.3rem',
                width: '100%'
              }}
              disabled={addingToCart}
            >
              {addingToCart ? 'Adding to Cart...' : `🛒 Add to Cart - Rs.${product.price}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail  // ← MAKE SURE THIS LINE EXISTS!