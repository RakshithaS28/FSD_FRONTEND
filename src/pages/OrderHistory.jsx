import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import '../styles/App.css'

const OrderHistory = ({ user }) => {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const userId = localStorage.getItem('userId')
  const userRole = localStorage.getItem('userRole')

  // Role protection - only customers can access
  useEffect(() => {
    if (userRole && userRole !== 'CUSTOMER') {
      alert('Access denied! Only customers can view order history.')
      navigate('/role-selection')
    }
  }, [userRole, navigate])

  // Fetch real orders from backend
  useEffect(() => {
    if (userId) {
      fetchOrders()
    }
  }, [userId])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:8081/orders/${userId}`)
      if (response.ok) {
        const data = await response.json()
        console.log('Real orders fetched:', data)
        setOrders(data)
      } else {
        setOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'DELIVERED':
        return { bg: '#E8F5E9', color: '#2E7D32', icon: '✅', label: 'Delivered' }
      case 'SHIPPED':
        return { bg: '#E3F2FD', color: '#1565C0', icon: '📦', label: 'Shipped' }
      case 'PROCESSING':
        return { bg: '#FFF3E0', color: '#E65100', icon: '⚙️', label: 'Processing' }
      case 'PENDING':
        return { bg: '#FFF8E1', color: '#F9A825', icon: '⏳', label: 'Pending' }
      case 'CANCELLED':
        return { bg: '#FFEBEE', color: '#C62828', icon: '❌', label: 'Cancelled' }
      default:
        return { bg: '#F5F5F5', color: '#757575', icon: '📋', label: status || 'Pending' }
    }
  }

  const getPaymentStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return { bg: '#E8F5E9', color: '#2E7D32', icon: '💰', label: 'Paid' }
      case 'PENDING':
        return { bg: '#FFF3E0', color: '#E65100', icon: '⏳', label: 'Pending' }
      case 'FAILED':
        return { bg: '#FFEBEE', color: '#C62828', icon: '❌', label: 'Failed' }
      default:
        return { bg: '#F5F5F5', color: '#757575', icon: '💳', label: status || 'Pending' }
    }
  }

  const getStatusSteps = (currentStatus) => {
    const steps = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED']
    const currentIndex = steps.indexOf(currentStatus?.toUpperCase())
    
    return steps.map((step, index) => ({
      name: step,
      completed: index <= currentIndex && currentIndex !== -1,
      active: index === currentIndex,
      label: step === 'PENDING' ? 'Order Placed' : 
             step === 'PROCESSING' ? 'Processing' : 
             step === 'SHIPPED' ? 'Shipped' : 'Delivered'
    }))
  }

  const handleViewDetails = (order) => {
    setSelectedOrder(order)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedOrder(null)
  }

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true
    if (filter === 'delivered') return order.status?.toUpperCase() === 'DELIVERED'
    if (filter === 'processing') return order.status?.toUpperCase() === 'PROCESSING'
    if (filter === 'shipped') return order.status?.toUpperCase() === 'SHIPPED'
    if (filter === 'pending') return order.status?.toUpperCase() === 'PENDING'
    if (filter === 'cancelled') return order.status?.toUpperCase() === 'CANCELLED'
    return true
  })

  // Order Details Modal Component
  const OrderDetailsModal = ({ order, onClose }) => {
    if (!order) return null
    
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
      }} onClick={onClose}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          padding: '30px',
          position: 'relative'
        }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '15px',
              right: '15px',
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            ✕
          </button>
          
          <h2 style={{ color: 'var(--dark-brown)', marginBottom: '20px' }}>Order Details #{order.id}</h2>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: 'var(--dark-brown)' }}>Order Information</h4>
            <p><strong>Order Date:</strong> {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'N/A'}</p>
            <p><strong>Order Status:</strong> <span style={{ color: getStatusColor(order.status).color }}>{order.status || 'Pending'}</span></p>
            <p><strong>Payment Status:</strong> <span style={{ color: getPaymentStatusColor(order.paymentStatus).color }}>{order.paymentStatus || 'Pending'}</span></p>
            <p><strong>Payment Method:</strong> {order.paymentMethod || 'N/A'}</p>
            <p><strong>Total Amount:</strong> <strong>₹{order.totalAmount}</strong></p>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: 'var(--dark-brown)' }}>Products</h4>
            <div style={{ background: 'var(--cream)', padding: '15px', borderRadius: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{order.productName || 'Product'}</strong>
                  <p style={{ margin: '5px 0 0 0', color: 'var(--secondary-brown)' }}>Quantity: {order.quantity || 1}</p>
                </div>
                <div style={{ fontWeight: 'bold' }}>₹{order.totalAmount}</div>
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ color: 'var(--dark-brown)' }}>Shipping Address</h4>
            <div style={{ background: 'var(--cream)', padding: '15px', borderRadius: '10px' }}>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{order.address || 'Address not available'}</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            {order.status?.toUpperCase() === 'DELIVERED' && (
              <button className="btn btn-primary">⭐ Write a Review</button>
            )}
            <button className="btn btn-secondary" onClick={() => alert(`Invoice for Order #${order.id} will be sent to your email`)}>
              📧 Download Invoice
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
        <Navbar user={user} cart={[]} showBack={true} showCart={true} />
        <div style={{ textAlign: 'center', padding: '100px' }}>
          <p>Loading your orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <Navbar user={user} cart={[]} showBack={true} showCart={true} />
      
      {/* Order Details Modal */}
      {showModal && <OrderDetailsModal order={selectedOrder} onClose={closeModal} />}
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <div style={{ 
          background: 'white', 
          padding: '40px', 
          borderRadius: '20px',
          boxShadow: 'var(--shadow)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap' }}>
            <h1 style={{ color: 'var(--dark-brown)', margin: 0 }}>📋 My Orders</h1>
            
            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
              <button 
                onClick={() => setFilter('all')}
                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px' }}
              >
                All ({orders.length})
              </button>
              <button 
                onClick={() => setFilter('pending')}
                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px' }}
              >
                Pending ({orders.filter(o => o.status?.toUpperCase() === 'PENDING').length})
              </button>
              <button 
                onClick={() => setFilter('processing')}
                className={`btn ${filter === 'processing' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px' }}
              >
                Processing ({orders.filter(o => o.status?.toUpperCase() === 'PROCESSING').length})
              </button>
              <button 
                onClick={() => setFilter('shipped')}
                className={`btn ${filter === 'shipped' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px' }}
              >
                Shipped ({orders.filter(o => o.status?.toUpperCase() === 'SHIPPED').length})
              </button>
              <button 
                onClick={() => setFilter('delivered')}
                className={`btn ${filter === 'delivered' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 16px' }}
              >
                Delivered ({orders.filter(o => o.status?.toUpperCase() === 'DELIVERED').length})
              </button>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📦</div>
              <h3 style={{ color: 'var(--secondary-brown)', marginBottom: '10px' }}>No orders found</h3>
              <p style={{ color: 'var(--secondary-brown)', marginBottom: '30px' }}>
                {filter === 'all' ? "You haven't placed any orders yet." : `No ${filter} orders found.`}
              </p>
              <button 
                onClick={() => navigate('/customer-home')}
                className="btn btn-primary"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '30px' }}>
              {filteredOrders.map(order => {
                const statusStyle = getStatusColor(order.status)
                const paymentStyle = getPaymentStatusColor(order.paymentStatus)
                const steps = getStatusSteps(order.status)
                
                return (
                  <div key={order.id} style={{ 
                    background: 'white', 
                    border: '2px solid var(--light-brown)',
                    borderRadius: '15px',
                    overflow: 'hidden',
                    transition: 'transform 0.3s ease',
                    boxShadow: 'var(--shadow)'
                  }}>
                    {/* Order Header */}
                    <div style={{ 
                      background: 'var(--light-brown)', 
                      padding: '15px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      <div>
                        <strong style={{ fontSize: '1.1rem' }}>Order #{order.id}</strong>
                        <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem' }}>
                          Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{
                          background: statusStyle.bg,
                          color: statusStyle.color,
                          padding: '5px 12px',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: 'bold'
                        }}>
                          {statusStyle.icon} {statusStyle.label}
                        </span>
                        <span style={{
                          background: paymentStyle.bg,
                          color: paymentStyle.color,
                          padding: '5px 12px',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: 'bold'
                        }}>
                          {paymentStyle.icon} {paymentStyle.label}
                        </span>
                      </div>
                    </div>
                    
                    {/* Order Body */}
                    <div style={{ padding: '20px' }}>
                      {/* Order Items Summary */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: 'var(--dark-brown)', marginBottom: '15px' }}>Order Summary</h4>
                        <div style={{ 
                          background: 'var(--cream)', 
                          padding: '15px', 
                          borderRadius: '10px' 
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                            <div>
                              <strong>{order.productName || 'Product'}</strong>
                            </div>
                            <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                              ₹{order.totalAmount}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Order Status Tracker */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: 'var(--dark-brown)', marginBottom: '15px' }}>Order Status</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                          {steps.map((step, index) => (
                            <div key={step.name} style={{ 
                              flex: 1, 
                              textAlign: 'center',
                              position: 'relative',
                              minWidth: '80px'
                            }}>
                              {index < steps.length - 1 && (
                                <div style={{
                                  position: 'absolute',
                                  top: '25px',
                                  left: '50%',
                                  width: '100%',
                                  height: '3px',
                                  background: step.completed ? '#4CAF50' : '#E0E0E0',
                                  zIndex: 0
                                }} />
                              )}
                              <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{
                                  width: '50px',
                                  height: '50px',
                                  borderRadius: '50%',
                                  background: step.completed ? '#4CAF50' : (step.active ? '#FF9800' : '#E0E0E0'),
                                  color: 'white',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  margin: '0 auto',
                                  fontSize: '1.2rem'
                                }}>
                                  {step.completed ? '✓' : (step.active ? '⏳' : '○')}
                                </div>
                                <p style={{ 
                                  marginTop: '10px', 
                                  fontWeight: step.active ? 'bold' : 'normal',
                                  color: step.completed ? '#4CAF50' : (step.active ? '#FF9800' : '#757575')
                                }}>
                                  {step.label}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Shipping Address Preview */}
                      <div style={{ 
                        background: 'var(--cream)', 
                        padding: '15px', 
                        borderRadius: '10px',
                        marginBottom: '20px'
                      }}>
                        <h4 style={{ color: 'var(--dark-brown)', marginBottom: '10px' }}>Shipping Address</h4>
                        <p style={{ margin: 0 }}>{order.address ? order.address.substring(0, 100) : 'Address not available'}{order.address?.length > 100 ? '...' : ''}</p>
                      </div>
                      
                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <button 
                          className="btn btn-primary" 
                          onClick={() => handleViewDetails(order)}
                        >
                          🔍 View Full Details
                        </button>
                        {order.status?.toUpperCase() === 'DELIVERED' && (
                          <button className="btn btn-primary" onClick={() => alert('Write a review for this product!')}>
                            ⭐ Write a Review
                          </button>
                        )}
                        <button className="btn btn-secondary" onClick={() => alert(`Invoice for Order #${order.id} will be sent to your email`)}>
                          📧 Get Invoice
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderHistory