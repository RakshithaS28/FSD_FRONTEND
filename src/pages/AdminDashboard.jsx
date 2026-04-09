import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const AdminDashboard = ({ user }) => {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingConsultantProducts: [],
    pendingAdminProducts: [],
    recentTransactions: [],
    allOrders: [],
    allProducts: [],
    loading: true
  })

  useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole && userRole !== 'ADMIN') {
      alert('Access denied!')
      navigate('/role-selection')
    }
  }, [navigate])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [usersRes, productsRes, ordersRes, revenueRes, pendingConsultantRes, pendingAdminRes, allOrdersRes, allProductsRes] = await Promise.all([
        fetch('http://localhost:8081/api/admin/users/count'),
        fetch('http://localhost:8081/api/admin/products/count'),
        fetch('http://localhost:8081/api/admin/orders/count'),
        fetch('http://localhost:8081/api/admin/revenue'),
        fetch('http://localhost:8081/api/admin/products/pending'),
        fetch('http://localhost:8081/api/admin/products/pending-admin'),
        fetch('http://localhost:8081/api/admin/orders/all'),
        fetch('http://localhost:8081/products/all')
      ])

      const totalUsers = usersRes.ok ? (await usersRes.json()).count : 0
      const totalProducts = productsRes.ok ? (await productsRes.json()).count : 0
      const totalOrders = ordersRes.ok ? (await ordersRes.json()).count : 0
      const totalRevenue = revenueRes.ok ? (await revenueRes.json()).total : 0
      const pendingConsultantProducts = pendingConsultantRes.ok ? await pendingConsultantRes.json() : []
      const pendingAdminProducts = pendingAdminRes.ok ? await pendingAdminRes.json() : []
      const allOrders = allOrdersRes.ok ? await allOrdersRes.json() : []
      const allProducts = allProductsRes.ok ? await allProductsRes.json() : []

      const recentTransactions = allOrders.slice(0, 10)

      setDashboardData({
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingConsultantProducts,
        pendingAdminProducts,
        recentTransactions,
        allOrders,
        allProducts,
        loading: false
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setDashboardData(prev => ({ ...prev, loading: false }))
    }
  }

  const finalApproveProduct = async (productId, notes) => {
    try {
      const response = await fetch(`http://localhost:8081/api/admin/products/${productId}/final-approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      })
      if (response.ok) {
        alert('Product approved and is now live!')
        fetchDashboardData()
      } else {
        alert('Failed to approve product')
      }
    } catch (error) {
      console.error('Error approving product:', error)
      alert('Error approving product')
    }
  }

  const finalRejectProduct = async (productId, reason) => {
    if (!reason) {
      reason = prompt('Enter rejection reason:')
      if (!reason) return
    }
    
    try {
      const response = await fetch(`http://localhost:8081/api/admin/products/${productId}/final-reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, notes: reason })
      })
      if (response.ok) {
        alert('Product rejected!')
        fetchDashboardData()
      } else {
        alert('Failed to reject product')
      }
    } catch (error) {
      console.error('Error rejecting product:', error)
      alert('Error rejecting product')
    }
  }

  const updatePaymentStatus = async (orderId, status) => {
    try {
      const response = await fetch(`http://localhost:8081/api/admin/orders/${orderId}/payment-status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: status })
      })
      if (response.ok) {
        alert('Payment status updated')
        fetchDashboardData()
      } else {
        alert('Failed to update payment status')
      }
    } catch (error) {
      console.error('Error updating payment:', error)
      alert('Error updating payment status')
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`http://localhost:8081/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (response.ok) {
        alert('Order status updated')
        fetchDashboardData()
      } else {
        alert('Failed to update order status')
      }
    } catch (error) {
      console.error('Error updating order:', error)
      alert('Error updating order status')
    }
  }

  const dashboardSections = {
    overview: {
      title: "Platform Overview",
      content: (
        <div>
          <h3 style={{ color: 'var(--dark-brown)' }}>Welcome, Administrator! ⚙️</h3>
          
          {dashboardData.loading ? (
            <p>Loading dashboard data...</p>
          ) : (
            <div>
              {/* Statistics Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '30px' }}>
                <div style={{ background: 'var(--light-brown)', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--dark-brown)' }}>Total Users</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-brown)' }}>{dashboardData.totalUsers}</p>
                </div>
                <div style={{ background: 'var(--light-brown)', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--dark-brown)' }}>Total Products</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-brown)' }}>{dashboardData.totalProducts}</p>
                </div>
                <div style={{ background: 'var(--light-brown)', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--dark-brown)' }}>Total Orders</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-brown)' }}>{dashboardData.totalOrders}</p>
                </div>
                <div style={{ background: 'var(--light-brown)', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--dark-brown)' }}>Total Revenue</h4>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-brown)' }}>₹{dashboardData.totalRevenue.toLocaleString()}</p>
                </div>
              </div>
              
              {/* Pending Admin Approvals (after consultant approved) */}
              {dashboardData.pendingAdminProducts.length > 0 && (
                <div style={{ marginTop: '30px', background: '#FFF3E0', padding: '20px', borderRadius: '10px' }}>
                  <h4 style={{ color: '#E65100' }}>⏳ Pending Your Final Approval ({dashboardData.pendingAdminProducts.length})</h4>
                  {dashboardData.pendingAdminProducts.map(product => (
                    <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div>
                          <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                          <p style={{ margin: '5px 0' }}>By: {product.artisan}</p>
                          <p style={{ margin: '5px 0' }}>Price: ₹{product.price}</p>
                          <p style={{ margin: '5px 0', color: '#FF9800' }}>Consultant Notes: {product.consultantNotes}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                          <button 
                            className="btn btn-primary" 
                            onClick={() => finalApproveProduct(product.id, 'Approved by Admin')}
                          >
                            ✅ Final Approve & Publish
                          </button>
                          <button 
                            className="btn btn-danger" 
                            onClick={() => finalRejectProduct(product.id)}
                          >
                            ❌ Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Pending Consultant Verification */}
              {dashboardData.pendingConsultantProducts.length > 0 && (
                <div style={{ marginTop: '30px', background: '#FFF3E0', padding: '20px', borderRadius: '10px' }}>
                  <h4 style={{ color: '#E65100' }}>⏳ Pending Consultant Verification ({dashboardData.pendingConsultantProducts.length})</h4>
                  {dashboardData.pendingConsultantProducts.map(product => (
                    <div key={product.id} style={{ marginTop: '10px', padding: '15px', background: 'white', borderRadius: '8px' }}>
                      <strong style={{ color: 'var(--dark-brown)' }}>{product.name}</strong>
                      <p>By: {product.artisan} | Price: ₹{product.price}</p>
                      <p>Status: <span style={{ color: '#FF9800' }}>Waiting for consultant review</span></p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )
    },
    transactions: {
      title: "Transactions & Payments",
      content: (
        <div>
          <h4 style={{ color: 'var(--dark-brown)' }}>Recent Orders & Payments</h4>
          
          {dashboardData.loading ? (
            <p>Loading transactions...</p>
          ) : dashboardData.recentTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '10px' }}>
              <p>No orders placed yet</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '10px', overflow: 'hidden' }}>
                <thead>
                  <tr style={{ background: 'var(--light-brown)' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Order ID</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Customer</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Amount</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Payment Method</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Payment Status</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Order Status</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentTransactions.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid var(--light-brown)' }}>
                      <td style={{ padding: '12px' }}>#{order.id}</td>
                      <td style={{ padding: '12px' }}>{order.customerName || 'Customer'}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>₹{order.totalAmount}</td>
                      <td style={{ padding: '12px' }}>{order.paymentMethod || 'N/A'}</td>
                      <td style={{ padding: '12px' }}>
                        <select 
                          value={order.paymentStatus || 'PENDING'}
                          onChange={(e) => updatePaymentStatus(order.id, e.target.value)}
                          style={{ 
                            padding: '5px', 
                            borderRadius: '5px',
                            background: order.paymentStatus === 'COMPLETED' ? '#E8F5E9' : order.paymentStatus === 'FAILED' ? '#FFEBEE' : '#FFF3E0',
                            color: order.paymentStatus === 'COMPLETED' ? '#2E7D32' : order.paymentStatus === 'FAILED' ? '#C62828' : '#E65100'
                          }}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="FAILED">Failed</option>
                        </select>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <select 
                          value={order.status || 'PENDING'}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          style={{ 
                            padding: '5px', 
                            borderRadius: '5px',
                            background: order.status === 'DELIVERED' ? '#E8F5E9' : order.status === 'SHIPPED' ? '#E3F2FD' : '#FFF3E0'
                          }}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="PROCESSING">Processing</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ padding: '12px' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '12px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                          onClick={() => navigate(`/order-details/${order.id}`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Summary Cards */}
          {!dashboardData.loading && dashboardData.totalOrders > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '30px' }}>
              <div style={{ background: '#E8F5E9', padding: '15px', borderRadius: '10px', textAlign: 'center' }}>
                <h5>Completed Payments</h5>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2E7D32' }}>
                  ₹{dashboardData.recentTransactions
                    .filter(o => o.paymentStatus === 'COMPLETED')
                    .reduce((sum, o) => sum + (o.totalAmount || 0), 0)
                    .toLocaleString()}
                </p>
              </div>
              <div style={{ background: '#FFF3E0', padding: '15px', borderRadius: '10px', textAlign: 'center' }}>
                <h5>Pending Payments</h5>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#E65100' }}>
                  ₹{dashboardData.recentTransactions
                    .filter(o => o.paymentStatus === 'PENDING')
                    .reduce((sum, o) => sum + (o.totalAmount || 0), 0)
                    .toLocaleString()}
                </p>
              </div>
              <div style={{ background: '#E3F2FD', padding: '15px', borderRadius: '10px', textAlign: 'center' }}>
                <h5>Total Orders</h5>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1565C0' }}>
                  {dashboardData.totalOrders}
                </p>
              </div>
            </div>
          )}
        </div>
      )
    },
    products: {
      title: "Product Management",
      content: (
        <div>
          <h4 style={{ color: 'var(--dark-brown)', marginBottom: '20px' }}>All Products</h4>
          
          {dashboardData.loading ? (
            <p>Loading products...</p>
          ) : dashboardData.allProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: '10px' }}>
              <p>No products found</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse', 
                background: 'white', 
                borderRadius: '10px', 
                overflow: 'hidden',
                boxShadow: 'var(--shadow)'
              }}>
                <thead>
                  <tr style={{ background: 'var(--light-brown)' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>ID</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Image</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Product Name</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Artisan</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Price</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.allProducts.map(product => (
                    <tr key={product.id} style={{ borderBottom: '1px solid var(--light-brown)' }}>
                      <td style={{ padding: '12px' }}>{product.id}</td>
                      <td style={{ padding: '12px' }}>
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '5px' }}
                          onError={(e) => { e.target.src = '/images/placeholder.jpg' }}
                        />
                      </td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{product.name}</td>
                      <td style={{ padding: '12px' }}>{product.artisan}</td>
                      <td style={{ padding: '12px' }}>{product.category}</td>
                      <td style={{ padding: '12px' }}>₹{product.price}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          background: product.status === 'APPROVED' ? '#4CAF50' : 
                                    product.status === 'PENDING' ? '#FF9800' : 
                                    product.status === 'REJECTED' ? '#f44336' : 
                                    product.status === 'CONSULTANT_APPROVED' ? '#2196F3' : '#9E9E9E',
                          color: 'white'
                        }}>
                          {product.status === 'CONSULTANT_APPROVED' ? 'CONSULTANT APPROVED' : product.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                          onClick={() => window.open(`/product/${product.id}`, '_blank')}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <p style={{ color: 'var(--secondary-brown)' }}>Total Products: <strong>{dashboardData.allProducts.length}</strong></p>
          </div>
        </div>
      )
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={false} showCart={false} showHome={false} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '50px', color: 'var(--dark-brown)', fontSize: '2.5rem', fontWeight: '300' }}>⚙️ Admin Dashboard</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '30px' }}>
          <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: 'var(--shadow)' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--dark-brown)' }}>Admin Tools</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {Object.keys(dashboardSections).map(section => (
                <button 
                  key={section} 
                  onClick={() => setActiveSection(section)} 
                  className={`btn ${activeSection === section ? 'btn-primary' : 'btn-secondary'}`} 
                  style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  {section === 'overview' && '📊 Overview'}
                  {section === 'transactions' && '💰 Transactions & Payments'}
                  {section === 'products' && '📦 Products'}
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

export default AdminDashboard