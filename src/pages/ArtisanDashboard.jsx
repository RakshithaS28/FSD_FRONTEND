import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useNotifications } from '../contexts/NotificationContext'
import '../styles/App.css'

const ArtisanDashboard = ({ user }) => {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [dashboardData, setDashboardData] = useState({
    totalProducts: 0,
    totalSales: 0,
    pendingOrders: 0,
    recentOrders: [],
    topProducts: [],
    rejectedProducts: [],
    pendingVerification: [],
    changesRequestedProducts: [],
    loading: true
  })
  const { notifications, unreadCount, fetchNotifications } = useNotifications()

  // Refresh notifications every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (fetchNotifications) {
        fetchNotifications()
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'ARTISAN') {
      alert('Access denied!')
      navigate('/role-selection')
    }
  }, [navigate])

  const userId = localStorage.getItem('userId')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const productsRes = await fetch(`http://localhost:8081/products/user/${userId}`)
      let allProducts = []
      if (productsRes.ok) {
        allProducts = await productsRes.json()
      }
      
      const totalProducts = allProducts.length
      const pendingVerification = allProducts.filter(p => p.status === 'PENDING')
      const rejectedProducts = allProducts.filter(p => p.status === 'REJECTED')
      const changesRequestedProducts = allProducts.filter(p => p.status === 'CHANGES_REQUESTED')
      
      const salesRes = await fetch(`http://localhost:8081/api/artisan/${userId}/sales`)
      let totalSales = 0
      if (salesRes.ok) {
        const data = await salesRes.json()
        totalSales = data.total || 0
      }

      const ordersRes = await fetch(`http://localhost:8081/api/artisan/${userId}/orders/pending`)
      let pendingOrders = 0
      if (ordersRes.ok) {
        const data = await ordersRes.json()
        pendingOrders = data.count || 0
      }

      const recentOrdersRes = await fetch(`http://localhost:8081/api/artisan/${userId}/orders/recent`)
      let recentOrders = []
      if (recentOrdersRes.ok) {
        recentOrders = await recentOrdersRes.json()
      }

      setDashboardData({
        totalProducts,
        totalSales,
        pendingOrders,
        recentOrders,
        topProducts: [],
        rejectedProducts,
        pendingVerification,
        changesRequestedProducts,
        loading: false
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setDashboardData(prev => ({ ...prev, loading: false }))
    }
  }

  const dashboardSections = {
    overview: {
      title: "Dashboard Overview",
      content: (
        <div>
          <h3 style={{ color: 'var(--dark-brown)' }}>Welcome, {user?.username || 'Artisan'}! 🎨</h3>
          
          {/* Notifications Panel */}
          {notifications.length > 0 && (
            <div style={{ 
              background: '#E3F2FD', 
              padding: '15px', 
              borderRadius: '10px', 
              marginBottom: '20px',
              border: '1px solid #2196F3'
            }}>
              <h4 style={{ color: 'var(--dark-brown)' }}>🔔 Notifications ({unreadCount} unread)</h4>
              {notifications.slice(0, 5).map(notif => (
                <div key={notif.id} style={{ 
                  padding: '10px', 
                  marginTop: '10px', 
                  background: notif.read ? '#fff' : '#FFF3E0',
                  borderRadius: '5px',
                  borderLeft: `3px solid ${notif.type === 'alert' ? '#f44336' : '#4CAF50'}`
                }}>
                  <strong style={{ color: 'var(--dark-brown)' }}>{notif.title}</strong>
                  <p style={{ margin: '5px 0', fontSize: '0.9rem', color: 'var(--text-dark)' }}>{notif.message}</p>
                  <small style={{ color: 'var(--secondary-brown)' }}>{notif.time}</small>
                </div>
              ))}
            </div>
          )}
          
          {dashboardData.loading ? (
            <p>Loading...</p>
          ) : (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '30px' }}>
                <div style={{ background: 'var(--light-brown)', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--dark-brown)' }}>Total Products</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-brown)' }}>{dashboardData.totalProducts}</p>
                </div>
                <div style={{ background: '#FFF3E0', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: '#E65100' }}>Pending Verification</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#FF9800' }}>{dashboardData.pendingVerification.length}</p>
                </div>
                <div style={{ background: '#E8F5E9', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: '#2E7D32' }}>Total Sales</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4CAF50' }}>₹{dashboardData.totalSales}</p>
                </div>
                <div style={{ background: '#FFEBEE', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: '#C62828' }}>Needs Changes</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f44336' }}>{dashboardData.changesRequestedProducts.length}</p>
                </div>
              </div>
              
              {/* Changes Requested Products */}
              {dashboardData.changesRequestedProducts.length > 0 && (
                <div style={{ marginTop: '30px', background: '#FFF3E0', padding: '20px', borderRadius: '10px' }}>
                  <h4 style={{ color: '#E65100' }}>🔄 Products Needing Changes</h4>
                  {dashboardData.changesRequestedProducts.map(product => (
                    <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                      <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                      <p style={{ color: '#E65100', marginTop: '5px' }}>
                        <strong>Feedback from Consultant:</strong> {product.consultantNotes}
                      </p>
                      <button 
                        className="btn btn-primary" 
                        style={{ marginTop: '10px' }}
                        onClick={() => navigate(`/edit-product/${product.id}`)}
                      >
                        ✏️ Edit & Resubmit
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Rejected Products */}
              {dashboardData.rejectedProducts.length > 0 && (
                <div style={{ marginTop: '30px', background: '#FFEBEE', padding: '20px', borderRadius: '10px' }}>
                  <h4 style={{ color: '#C62828' }}>❌ Rejected Products</h4>
                  {dashboardData.rejectedProducts.map(product => (
                    <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                      <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                      <p style={{ color: '#C62828', marginTop: '5px' }}>
                        <strong>Reason:</strong> {product.rejectionReason || product.consultantNotes}
                      </p>
                      <button 
                        className="btn btn-primary" 
                        style={{ marginTop: '10px' }}
                        onClick={() => navigate(`/edit-product/${product.id}`)}
                      >
                        ✏️ Edit & Resubmit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )
    },
    products: {
      title: "Product Management",
      content: (
        <div>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
            <button onClick={() => navigate('/add-product')} className="btn btn-primary">➕ Add New Product</button>
            <button onClick={() => navigate('/delete-product')} className="btn btn-secondary">🗑️ Manage Products</button>
          </div>
          
          <div style={{ display: 'grid', gap: '20px' }}>
            {/* Pending Products */}
            {dashboardData.pendingVerification.length > 0 && (
              <div style={{ background: '#FFF3E0', padding: '20px', borderRadius: '10px' }}>
                <h4 style={{ color: '#E65100' }}>⏳ Pending Verification ({dashboardData.pendingVerification.length})</h4>
                {dashboardData.pendingVerification.map(product => (
                  <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                    <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                    <p>Status: <span style={{ color: '#FF9800' }}>Waiting for consultant review</span></p>
                  </div>
                ))}
              </div>
            )}
            
            {/* Changes Requested Products */}
            {dashboardData.changesRequestedProducts.length > 0 && (
              <div style={{ background: '#FFF3E0', padding: '20px', borderRadius: '10px' }}>
                <h4 style={{ color: '#E65100' }}>🔄 Changes Requested ({dashboardData.changesRequestedProducts.length})</h4>
                {dashboardData.changesRequestedProducts.map(product => (
                  <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                    <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                    <p><strong>Feedback:</strong> {product.consultantNotes}</p>
                    <button 
                      className="btn btn-primary" 
                      style={{ marginTop: '10px' }}
                      onClick={() => navigate(`/edit-product/${product.id}`)}
                    >
                      ✏️ Edit & Resubmit
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Rejected Products */}
            {dashboardData.rejectedProducts.length > 0 && (
              <div style={{ background: '#FFEBEE', padding: '20px', borderRadius: '10px' }}>
                <h4 style={{ color: '#C62828' }}>❌ Rejected Products ({dashboardData.rejectedProducts.length})</h4>
                {dashboardData.rejectedProducts.map(product => (
                  <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                    <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                    <p style={{ color: '#C62828' }}>Reason: {product.rejectionReason || product.consultantNotes}</p>
                    <button 
                      className="btn btn-primary" 
                      style={{ marginTop: '10px' }}
                      onClick={() => navigate(`/edit-product/${product.id}`)}
                    >
                      ✏️ Edit & Resubmit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    },
    orders: {
      title: "Order Management",
      content: (
        <div>
          <h4 style={{ color: 'var(--dark-brown)' }}>Recent Orders</h4>
          {dashboardData.recentOrders.length === 0 ? (
            <p>No recent orders</p>
          ) : (
            dashboardData.recentOrders.map((order, index) => (
              <div key={index} style={{ padding: '15px', background: 'white', borderRadius: '8px', marginBottom: '10px' }}>
                <p><strong>Order ID:</strong> {order.id}</p>
                <p><strong>Product:</strong> {order.product}</p>
                <p><strong>Customer:</strong> {order.customer}</p>
                <p><strong>Status:</strong> {order.status}</p>
              </div>
            ))
          )}
        </div>
      )
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={false} showCart={false} showHome={false} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '50px', color: 'var(--dark-brown)', fontSize: '2.5rem', fontWeight: '300' }}>🎨 Artisan Dashboard</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '40px' }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', boxShadow: 'var(--shadow)' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--dark-brown)' }}>Navigation</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Object.keys(dashboardSections).map(section => (
                <button 
                  key={section} 
                  onClick={() => setActiveSection(section)} 
                  className={`btn ${activeSection === section ? 'btn-primary' : 'btn-secondary'}`} 
                  style={{ width: '100%', marginBottom: '10px', textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  {section === 'overview' && '📊 Overview'}
                  {section === 'products' && '📦 Products'}
                  {section === 'orders' && '📋 Orders'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', boxShadow: 'var(--shadow)' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--dark-brown)' }}>{dashboardSections[activeSection].title}</h2>
            {dashboardSections[activeSection].content}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ArtisanDashboard