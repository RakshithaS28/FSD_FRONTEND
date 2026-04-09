import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/App.css'

const RoleSelection = ({ setUser }) => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    const storedEmail = localStorage.getItem('userEmail')
    const storedUsername = localStorage.getItem('username')
    if (storedEmail) {
      setUserEmail(storedEmail)
    }
  }, [])

  const handleRoleSelect = async (role) => {
    const userId = localStorage.getItem('userId')
    
    if (!userId) {
      alert('Please login first')
      navigate('/login')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8081/auth/assign-role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: parseInt(userId),
          role: role
        })
      })

      if (response.ok) {
        const data = await response.json()
        
        // Store role in localStorage
        localStorage.setItem('userRole', role)
        
        // Update parent state
        setUser(prev => ({ ...prev, role: role }))
        
        // Navigate based on role
        if (role === 'CUSTOMER') {
          navigate('/customer-home')
        } else if (role === 'ARTISAN') {
          navigate('/artisan-dashboard')
        } else if (role === 'ADMIN') {
          navigate('/admin-dashboard')
        } else if (role === 'CONSULTANT') {
          navigate('/consultant-dashboard')
        }
      } else {
        const error = await response.text()
        alert('Failed to assign role: ' + error)
      }
    } catch (error) {
      console.error('Error assigning role:', error)
      alert('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="desktop-login-container">
        <div className="desktop-login-card">
          <p>Processing...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="desktop-login-container">
      <div className="desktop-login-card">
        <div className="desktop-tribal-icon">👥</div>
        
        <h1 className="desktop-login-title">Choose Your Role</h1>
        <p className="desktop-login-subtitle">Select how you want to experience tribal crafts</p>
        
        <div style={{ 
          background: '#f0f0f0', 
          padding: '10px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <small>Welcome, {localStorage.getItem('username') || 'User'}</small>
        </div>

        <div style={{ display: 'grid', gap: '20px', marginTop: '40px' }}>
          <button 
            onClick={() => handleRoleSelect('CUSTOMER')}
            className="btn btn-primary"
            style={{ padding: '20px', fontSize: '1.2rem' }}
          >
            🛍️ Customer - Shop Handicrafts
          </button>
          
          <button 
            onClick={() => handleRoleSelect('ARTISAN')}
            className="btn btn-secondary"
            style={{ padding: '20px', fontSize: '1.2rem' }}
          >
            🎨 Artisan - Sell Your Crafts
          </button>
          
          <button 
            onClick={() => handleRoleSelect('ADMIN')}
            className="btn btn-secondary"
            style={{ padding: '20px', fontSize: '1.2rem' }}
          >
            ⚙️ Admin - Manage Platform
          </button>
          
          <button 
            onClick={() => handleRoleSelect('CONSULTANT')}
            className="btn btn-secondary"
            style={{ padding: '20px', fontSize: '1.2rem' }}
          >
            📚 Cultural Consultant - Verify Content
          </button>
        </div>
        
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <small style={{ color: 'var(--secondary-brown)' }}>
            Note: Your role will be saved and cannot be changed without admin approval
          </small>
        </div>
      </div>
    </div>
  )
}

export default RoleSelection