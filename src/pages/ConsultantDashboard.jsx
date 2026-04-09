import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const ConsultantDashboard = ({ user }) => {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('verification')
  const [pendingProducts, setPendingProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState({})

  // ROLE PROTECTION
  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'CONSULTANT') {
      alert('Access denied! You do not have permission to view this page.')
      navigate('/role-selection')
    }
  }, [navigate])

  useEffect(() => {
    fetchPendingProducts()
  }, [])

  const fetchPendingProducts = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:8081/api/consultant/products/pending')
      if (response.ok) {
        const data = await response.json()
        setPendingProducts(data)
      }
    } catch (error) {
      console.error('Error fetching pending products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (productId) => {
    const reviewNotes = notes[productId] || ''
    if (!reviewNotes) {
      alert('Please add verification notes before approving')
      return
    }
    
    try {
      const response = await fetch(`http://localhost:8081/api/consultant/products/${productId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: reviewNotes })
      })
      if (response.ok) {
        alert('Product approved! Waiting for admin final approval.')
        fetchPendingProducts()
        setNotes({})
      }
    } catch (error) {
      console.error('Error approving product:', error)
      alert('Error approving product')
    }
  }

  const handleReject = async (productId) => {
    const reviewNotes = notes[productId] || ''
    if (!reviewNotes) {
      alert('Please add rejection reason')
      return
    }
    
    try {
      const response = await fetch(`http://localhost:8081/api/consultant/products/${productId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: reviewNotes })
      })
      if (response.ok) {
        alert('Product rejected')
        fetchPendingProducts()
        setNotes({})
      }
    } catch (error) {
      console.error('Error rejecting product:', error)
      alert('Error rejecting product')
    }
  }

  const handleRequestChanges = async (productId) => {
    const reviewNotes = notes[productId] || ''
    if (!reviewNotes) {
      alert('Please add change requests')
      return
    }
    
    try {
      const response = await fetch(`http://localhost:8081/api/consultant/products/${productId}/request-changes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: reviewNotes })
      })
      if (response.ok) {
        alert('Changes requested sent to artisan')
        fetchPendingProducts()
        setNotes({})
      }
    } catch (error) {
      console.error('Error requesting changes:', error)
      alert('Error requesting changes')
    }
  }

  const handleNotesChange = (productId, value) => {
    setNotes({ ...notes, [productId]: value })
  }

  const dashboardSections = {
    verification: {
      title: "Content Verification",
      content: (
        <div>
          <h4>Pending Cultural Verification ({pendingProducts.length})</h4>
          {loading ? (
            <p>Loading pending products...</p>
          ) : pendingProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p>✅ No pending products! All products are verified.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px', marginTop: '20px' }}>
              {pendingProducts.map(product => (
                <div key={product.id} style={{ 
                  padding: '20px', 
                  background: 'white', 
                  border: '2px solid var(--light-brown)',
                  borderRadius: '10px'
                }}>
                  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    {product.imageUrl && (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: '0 0 5px 0', color: 'var(--dark-brown)' }}>{product.name}</h5>
                      <p style={{ margin: 0, color: 'var(--secondary-brown)' }}>By {product.artisan}</p>
                      <p style={{ margin: '10px 0' }}>Category: {product.category}</p>
                      <p style={{ margin: '10px 0' }}>Price: Rs.{product.price}</p>
                      <p style={{ margin: '10px 0' }}>{product.description}</p>
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '15px' }}>
                    <label style={{ fontWeight: 'bold' }}>Verification Notes:</label>
                    <textarea
                      value={notes[product.id] || ''}
                      onChange={(e) => handleNotesChange(product.id, e.target.value)}
                      placeholder="Add cultural verification notes, authenticity check, etc."
                      style={{ 
                        width: '100%', 
                        padding: '10px', 
                        marginTop: '5px',
                        border: '1px solid var(--light-brown)',
                        borderRadius: '8px',
                        minHeight: '80px'
                      }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleApprove(product.id)}
                    >
                      ✅ Approve
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => handleRequestChanges(product.id)}
                    >
                      🔄 Request Changes
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleReject(product.id)}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    },
    heritage: {
      title: "Heritage Validation",
      content: (
        <div>
          <h4>Traditional Technique Validation</h4>
          <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid var(--light-brown)' }}>
            <h5>Validation Guidelines</h5>
            <div style={{ display: 'grid', gap: '15px', marginTop: '15px' }}>
              <div style={{ padding: '15px', background: 'var(--cream)', borderRadius: '5px' }}>
                <strong>✅ Traditional Pottery Techniques</strong>
                <ul style={{ margin: '10px 0 0 20px' }}>
                  <li>Hand-coiling method verification</li>
                  <li>Natural clay sourcing</li>
                  <li>Traditional firing techniques</li>
                  <li>Authentic tribal motifs</li>
                </ul>
              </div>
              <div style={{ padding: '15px', background: 'var(--cream)', borderRadius: '5px' }}>
                <strong>✅ Weaving & Textile Traditions</strong>
                <ul style={{ margin: '10px 0 0 20px' }}>
                  <li>Handloom verification</li>
                  <li>Natural dye sources</li>
                  <li>Traditional patterns</li>
                  <li>Regional specificity</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )
    },
    research: {
      title: "Cultural Research",
      content: (
        <div>
          <h4>Research Database</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
            <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid var(--light-brown)' }}>
              <h5>📚 Tribal Craft Documentation</h5>
              <div style={{ marginTop: '15px' }}>
                <div style={{ padding: '10px', background: 'var(--cream)', borderRadius: '5px', marginBottom: '10px' }}>
                  <strong>Warli Art</strong>
                  <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>Documented: 85% complete</p>
                </div>
                <div style={{ padding: '10px', background: 'var(--cream)', borderRadius: '5px', marginBottom: '10px' }}>
                  <strong>Madhubani Painting</strong>
                  <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>Documented: 92% complete</p>
                </div>
                <div style={{ padding: '10px', background: 'var(--cream)', borderRadius: '5px' }}>
                  <strong>Bamboo Craft</strong>
                  <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>Documented: 78% complete</p>
                </div>
              </div>
            </div>
            <div style={{ background: 'white', padding: '20px', borderRadius: '10px', border: '1px solid var(--light-brown)' }}>
              <h5>🌍 Community Outreach</h5>
              <div style={{ marginTop: '15px' }}>
                <div style={{ padding: '15px', background: 'var(--cream)', borderRadius: '5px' }}>
                  <strong>Active Tribal Communities</strong>
                  <p style={{ margin: '10px 0' }}>12 communities engaged</p>
                  <button className="btn btn-primary" style={{ width: '100%' }}>View Community Map</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    guidelines: {
      title: "Content Guidelines",
      content: (
        <div>
          <h4>Cultural Content Standards</h4>
          <div style={{ background: 'white', padding: '25px', borderRadius: '10px', border: '1px solid var(--light-brown)' }}>
            <h5>📋 Guidelines for Product Listings</h5>
            <div style={{ marginTop: '20px', display: 'grid', gap: '15px' }}>
              <div style={{ padding: '15px', background: '#E8F5E8', borderRadius: '5px' }}>
                <strong>✅ Required Information</strong>
                <ul style={{ margin: '10px 0 0 20px' }}>
                  <li>Specific tribal origin</li>
                  <li>Traditional techniques used</li>
                  <li>Material authenticity</li>
                  <li>Cultural significance</li>
                </ul>
              </div>
              <div style={{ padding: '15px', background: '#FFEBEE', borderRadius: '5px' }}>
                <strong>❌ Prohibited Content</strong>
                <ul style={{ margin: '10px 0 0 20px' }}>
                  <li>Cultural appropriation</li>
                  <li>Misrepresentation of origins</li>
                  <li>Machine-made items as handmade</li>
                  <li>Unauthorized cultural symbols</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={false} showCart={false} showHome={false} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '50px', color: 'var(--dark-brown)', fontSize: '2.5rem', fontWeight: '300' }}>
          📚 Cultural Consultant Dashboard
        </h1>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '30px' }}>
          <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: 'var(--shadow)' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--dark-brown)' }}>Cultural Tools</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Object.keys(dashboardSections).map(section => (
                <button
                  key={section}
                  onClick={() => setActiveSection(section)}
                  className={`btn ${activeSection === section ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  {section === 'verification' && '✅ Content Verification'}
                  {section === 'heritage' && '🏺 Heritage Validation'}
                  {section === 'research' && '🌍 Cultural Research'}
                  {section === 'guidelines' && '📝 Content Guidelines'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', boxShadow: 'var(--shadow)' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--dark-brown)' }}>
              {dashboardSections[activeSection].title}
            </h2>
            {dashboardSections[activeSection].content}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConsultantDashboard