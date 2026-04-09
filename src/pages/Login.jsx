import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import '../styles/App.css'

const Login = ({ setUser }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [captcha, setCaptcha] = useState('')
  const [userCaptcha, setUserCaptcha] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Generate CAPTCHA
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(result);
    return result;
  }

  React.useEffect(() => {
    generateCaptcha();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    
    if (e.target.name === 'username') {
      if (e.target.value && !e.target.value.includes('@gmail.com')) {
        setUsernameError('Email must contain @gmail.com')
      } else {
        setUsernameError('')
      }
    }
  }

  const validateUsername = (username) => {
    return username.includes('@gmail.com')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateUsername(formData.username)) {
      setUsernameError('Email must contain @gmail.com')
      return
    }
    
    if (userCaptcha !== captcha) {
      alert('CAPTCHA verification failed! Please try again.');
      generateCaptcha();
      setUserCaptcha('');
      return;
    }

    setLoading(true)
    setLoginError('')

    try {
      const response = await fetch('http://localhost:8081/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.username,
          password: formData.password
        })
      })

      if (response.ok) {
        const data = await response.json()
        
        // Store user data in localStorage
        localStorage.setItem('token', data.token || 'dummy-token')
        localStorage.setItem('userId', data.id)
        localStorage.setItem('userRole', data.role || '')
        localStorage.setItem('username', data.firstName + ' ' + data.lastName)
        localStorage.setItem('userEmail', data.email)
        
        // Set user in parent state
        setUser({ 
          username: data.firstName + ' ' + data.lastName, 
          id: data.id, 
          role: data.role || ''
        })
        
        // Check if user already has a role
        if (data.role && data.role !== '') {
          // Redirect based on existing role
          if (data.role === 'CUSTOMER') {
            navigate('/customer-home')
          } else if (data.role === 'ARTISAN') {
            navigate('/artisan-dashboard')
          } else if (data.role === 'ADMIN') {
            navigate('/admin-dashboard')
          } else if (data.role === 'CONSULTANT') {
            navigate('/consultant-dashboard')
          } else {
            navigate('/role-selection')
          }
        } else {
          navigate('/role-selection')
        }
      } else {
        const error = await response.text()
        setLoginError('Invalid email or password. Please try again.')
      }
    } catch (error) {
      console.error('Login error:', error)
      setLoginError('Network error. Please check if backend is running on port 8081')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="desktop-login-container">
      <div className="desktop-login-card">
        <div className="desktop-tribal-icon">🎪</div>
        
        <h1 className="desktop-login-title">Welcome to Tribal Crafts</h1>
        <p className="desktop-login-subtitle">Sign in to explore authentic tribal handicrafts</p>

        {loginError && (
          <div style={{ 
            background: '#ffebee', 
            color: '#c62828', 
            padding: '10px', 
            borderRadius: '8px', 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="desktop-login-form">
          <div className="desktop-form-group">
            <label>Email</label>
            <input
              type="email"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your email address"
              required
              style={{
                borderColor: usernameError ? '#ff4444' : '',
                borderWidth: usernameError ? '2px' : '',
                borderStyle: 'solid'
              }}
            />
            {usernameError && (
              <div style={{ 
                color: '#ff4444', 
                fontSize: '14px', 
                marginTop: '5px',
                fontStyle: 'italic'
              }}>
                {usernameError}
              </div>
            )}
          </div>

          <div className="desktop-form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {/* CAPTCHA Section */}
          <div className="captcha-container">
            <div className="captcha-text">{captcha}</div>
            <button 
              type="button" 
              onClick={generateCaptcha}
              className="btn btn-secondary"
              style={{ marginBottom: '15px' }}
            >
              🔄 Refresh CAPTCHA
            </button>
            <input
              type="text"
              placeholder="Enter CAPTCHA"
              value={userCaptcha}
              onChange={(e) => setUserCaptcha(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid var(--light-brown)',
                borderRadius: '8px',
                fontSize: '16px',
                textAlign: 'center',
                letterSpacing: '2px'
              }}
              required
            />
          </div>

          <button type="submit" className="desktop-login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="desktop-signup-link">
          <p>Don't have an account? <Link to="/signup">Sign up here</Link></p>
        </div>
      </div>
    </div>
  )
}

export default Login