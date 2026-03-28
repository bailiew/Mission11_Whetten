import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import type { CartItem } from '../types/CartItem';

// Displays cart items with quantity, price, subtotal, and total
function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, removeFromCart, clearCart } = useCart();
  // Retrieve the page the user was on so "Continue Shopping" returns them there
  const { pageNum, pageSize } = location.state || {};
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="container py-4" style={{ maxWidth: '720px' }}>
      <h2 className="display-6 fw-semibold mb-1">Your Cart</h2>
      <p className="text-secondary mb-4">Review your selected books below.</p>
      <div>
        {cart.length === 0 ? (
          <p className="text-secondary">Your cart is empty.</p>
        ) : (
          <div>
            {cart.map((item: CartItem) => (
              <div className="card mb-3" key={item.bookId} style={{ borderRadius: '12px', border: '1px solid #d9e2ec', boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }}>
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1 fw-semibold" style={{ color: '#0f2d4d' }}>{item.title}</h5>
                    <span style={{ color: '#334155' }}>Qty: {item.quantity} @ ${item.price.toFixed(2)} = <strong>${(item.price * item.quantity).toFixed(2)}</strong></span>
                  </div>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => removeFromCart(item.bookId)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <h4 className="fw-semibold mt-3" style={{ color: '#0f2d4d' }}>Total: ${total.toFixed(2)}</h4>
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-outline-primary" onClick={() => navigate(`/AllBooks?pageNum=${pageNum || 1}&pageSize=${pageSize || 5}`)}>Continue Shopping</button>
        {cart.length > 0 && (
          <button className="btn btn-outline-danger" onClick={clearCart}>Clear Cart</button>
        )}
      </div>
    </div>
  );
}

export default CartPage;