import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import '../styles/App.css'

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [emailError, setEmailError] = useState('')
  const [loading, setLoading] = useState(false)
  const [signupError, setSignupError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    
    if (e.target.name === 'email') {
      if (e.target.value && !e.target.value.includes('@gmail.com')) {
        setEmailError('Email must contain @gmail.com')
      } else {
        setEmailError('')
      }
    }
  }

  const validateEmail = (email) => {
    return email.includes('@gmail.com')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateEmail(formData.email)) {
      setEmailError('Email must contain @gmail.com')
      return
    }
    
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords don't match!")
      return
    }

    if (formData.password.length < 6) {
      alert("Password must be at least 6 characters long!")
      return
    }

    setLoading(true)
    setSignupError('')

    try {
      const response = await fetch('http://localhost:8081/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          role: null  // No role assigned yet
        })
      })

      if (response.ok) {
        alert('Account created successfully! Please login.')
        navigate('/login')
      } else {
        const error = await response.text()
        setSignupError(error || 'Signup failed. Please try again.')
      }
    } catch (error) {
      console.error('Signup error:', error)
      setSignupError('Network error. Please check if backend is running on port 8081')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--dark-brown) 0%, var(--primary-brown) 50%, var(--light-brown) 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
        padding: '60px 50px',
        maxWidth: '500px',
        width: '100%',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: '-40px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, var(--primary-brown), var(--dark-brown))',
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem',
          color: 'white',
          boxShadow: '0 15px 35px rgba(0,0,0,0.2)'
        }}>
          🎨
        </div>

        <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '20px' }}>
          <h1 style={{
            color: 'var(--dark-brown)',
            fontSize: '2.8rem',
            fontWeight: '300',
            marginBottom: '10px'
          }}>
            Create Account
          </h1>
          <p style={{
            color: 'var(--secondary-brown)',
            fontSize: '1.2rem',
            margin: 0
          }}>
            Join our tribal crafts community
          </p>
        </div>

        {signupError && (
          <div style={{ 
            background: '#ffebee', 
            color: '#c62828', 
            padding: '10px', 
            borderRadius: '8px', 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {signupError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter your first name"
                required
              />
            </div>

            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter your last name"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '25px' }}>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              style={{
                borderColor: emailError ? '#ff4444' : '',
                borderWidth: emailError ? '2px' : '',
                borderStyle: 'solid'
              }}
              required
            />
            {emailError && (
              <div style={{ 
                color: '#ff4444', 
                fontSize: '14px', 
                marginTop: '5px',
                fontStyle: 'italic'
              }}>
                {emailError}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create password"
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: '100%',
              padding: '18px',
              fontSize: '1.2rem',
              fontWeight: '600',
              marginBottom: '10px'
            }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '30px',
          paddingTop: '20px',
          borderTop: '2px solid var(--light-brown)'
        }}>
          <p style={{
            color: 'var(--secondary-brown)',
            fontSize: '1.1rem',
            margin: 0
          }}>
            Already have an account?{' '}
            <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup