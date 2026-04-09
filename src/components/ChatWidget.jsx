import React, { useState, useEffect, useRef } from 'react'

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { text: "Hello! Welcome to Tribal Crafts. How can I help you today?", sender: 'bot' }
  ])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleSend = async () => {
    if (inputText.trim()) {
      // Add user message to UI
      const userMessage = { text: inputText, sender: 'user' }
      setMessages(prev => [...prev, userMessage])
      const userInput = inputText
      setInputText('')
      setIsLoading(true)

      try {
        // Send to backend
        const response = await fetch('http://localhost:8081/api/chat/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            message: userInput,
            timestamp: new Date().toISOString()
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to get response from server')
        }

        const data = await response.json()
        
        // Add bot response from backend
        setMessages(prev => [...prev, 
          { text: data.reply || "Thank you for your message. Our team will get back to you soon!", sender: 'bot' }
        ])
      } catch (error) {
        console.error('Chat API Error:', error)
        // Fallback message if backend fails
        setMessages(prev => [...prev, 
          { text: "Sorry, we're having trouble connecting. Please try again later or contact us at support@tribalcrafts.com", sender: 'bot' }
        ])
      } finally {
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="chat-widget">
      {isOpen && (
        <div className="chat-box">
          <div className="chat-header">
            <h4>💬 Tribal Crafts Support</h4>
            <p>We're here to help!</p>
          </div>
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} style={{ 
                textAlign: msg.sender === 'user' ? 'right' : 'left',
                marginBottom: '10px'
              }}>
                <div style={{
                  background: msg.sender === 'user' ? 'var(--primary-brown)' : 'var(--light-brown)',
                  color: msg.sender === 'user' ? 'white' : 'var(--text-dark)',
                  padding: '10px 15px',
                  borderRadius: '15px',
                  display: 'inline-block',
                  maxWidth: '80%'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                <div style={{
                  background: 'var(--light-brown)',
                  color: 'var(--text-dark)',
                  padding: '10px 15px',
                  borderRadius: '15px',
                  display: 'inline-block'
                }}>
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="chat-input">
            <input
              type="text"
              placeholder="Type your message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
            />
            <button 
              onClick={handleSend} 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      )}
      <button 
        className="chat-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬
      </button>
    </div>
  )
}

export default ChatWidget