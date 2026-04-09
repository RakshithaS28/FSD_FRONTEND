import React, { createContext, useContext, useState, useEffect } from 'react'

const NotificationContext = createContext()

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState(null)

  // Get userId from localStorage
  useEffect(() => {
    const storedUserId = localStorage.getItem('userId')
    console.log('Stored userId:', storedUserId)
    if (storedUserId) {
      setUserId(parseInt(storedUserId))
    }
  }, [])

  // Fetch notifications from backend when userId is available
  useEffect(() => {
    if (userId) {
      console.log('UserId set, fetching notifications for:', userId)
      fetchNotifications()
      
      // Poll for new notifications every 10 seconds
      const interval = setInterval(() => {
        console.log('Polling notifications...')
        fetchNotifications()
      }, 10000)
      return () => clearInterval(interval)
    }
  }, [userId])

  const fetchNotifications = async () => {
    if (!userId) {
      console.log('No userId, skipping fetch')
      return
    }
    
    try {
      console.log('Fetching notifications for userId:', userId)
      const response = await fetch(`http://localhost:8081/api/notifications/${userId}`)
      console.log('Response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Notifications received:', data)
        setNotifications(data)
        const unread = data.filter(n => !n.read).length
        setUnreadCount(unread)
      } else if (response.status === 404) {
        console.log('No notifications found (404)')
        useMockData()
      } else {
        console.log('Response not ok:', response.status)
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
      useMockData()
    } finally {
      setLoading(false)
    }
  }

  // Mock data for development (fallback when backend is not ready)
  const useMockData = () => {
    console.log('Using mock notification data')
    const mockNotifications = [
      {
        id: 1,
        type: 'order',
        title: 'New Order Received',
        message: 'You have received a new order for Tribal Pottery',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
        link: '/artisan-dashboard'
      },
      {
        id: 2,
        type: 'system',
        title: 'Platform Update',
        message: 'New features have been added to your dashboard',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false,
        link: '/customer-home'
      }
    ]
    setNotifications(mockNotifications)
    const unread = mockNotifications.filter(n => !n.read).length
    setUnreadCount(unread)
  }

  const addNotification = async (notification) => {
    if (!userId) return
    
    const newNotification = {
      userId: userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      link: notification.link || '',
      read: false
    }

    console.log('Adding notification:', newNotification)

    try {
      const response = await fetch(`http://localhost:8081/api/notifications/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newNotification)
      })
      
      if (response.ok) {
        const savedNotification = await response.json()
        console.log('Notification saved:', savedNotification)
        setNotifications(prev => [savedNotification, ...prev])
        setUnreadCount(prev => prev + 1)
      } else {
        console.log('Failed to save notification, status:', response.status)
      }
    } catch (error) {
      console.error('Error adding notification:', error)
    }
  }

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`http://localhost:8081/api/notifications/${id}/read`, {
        method: 'PUT'
      })
      
      if (response.ok) {
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === id ? { ...notification, read: true } : notification
          )
        )
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`http://localhost:8081/api/notifications/${userId}/read-all`, {
        method: 'PUT'
      })
      
      if (response.ok) {
        setNotifications(prev =>
          prev.map(notification => ({ ...notification, read: true }))
        )
        setUnreadCount(0)
      }
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  const deleteNotification = async (id) => {
    const notification = notifications.find(n => n.id === id)
    
    try {
      const response = await fetch(`http://localhost:8081/api/notifications/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.filter(notification => notification.id !== id))
        if (notification && !notification.read) {
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  const clearAllNotifications = async () => {
    try {
      const response = await fetch(`http://localhost:8081/api/notifications/${userId}/clear`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setNotifications([])
        setUnreadCount(0)
      }
    } catch (error) {
      console.error('Error clearing notifications:', error)
    }
  }

  // Format time for display
  const formatTime = (timeISO) => {
    if (!timeISO) return 'Just now'
    
    const now = new Date()
    const time = new Date(timeISO)
    const diffMs = now - time
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    return time.toLocaleDateString()
  }

  // Enhance notifications with formatted time
  const enhancedNotifications = notifications.map(notif => ({
    ...notif,
    time: formatTime(notif.createdAt || notif.time)
  }))

  const value = {
    notifications: enhancedNotifications,
    unreadCount,
    loading,
    fetchNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}