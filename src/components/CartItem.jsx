import React from 'react'

const CartItem = ({ item, onRemove }) => {
  console.log('CartItem received:', item)

  return (
    <div className="cart-item">
      <img 
        src={item.image || '/images/placeholder.jpg'} 
        alt={item.name || 'Product'}
        className="cart-item-image"
        onError={(e) => {
          e.target.src = '/images/placeholder.jpg'
        }}
      />
      <div className="cart-item-info">
        <h3>{item.name || 'Product'}</h3>
        <p style={{ color: 'var(--secondary-brown)', marginBottom: '10px' }}>
          By {item.artisan || 'Tribal Artisan'}
        </p>
        <p className="product-price">Rs.{item.price || 0}</p>
        {item.quantity > 1 && <p>Quantity: {item.quantity}</p>}
      </div>
      <button 
        onClick={() => {
          console.log('Remove clicked for ID:', item.cartId || item.id)
          onRemove(item.cartId || item.id)
        }}
        className="btn btn-danger"
      >
        Remove
      </button>
    </div>
  )
}

export default CartItem  // ← MUST HAVE THIS LINE