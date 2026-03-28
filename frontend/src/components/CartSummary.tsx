import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

// Floating cart widget — shows item count (badge) and total, click to go to cart
const CartSummary = () => {
  const navigate = useNavigate();
  const { cart } = useCart();
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      style={{
        position: 'fixed',
        top: '12px',
        right: '40px',
        background: '#ffffff',
        padding: '10px 16px',
        borderRadius: '12px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
        border: '1px solid #d9e2ec',
        fontSize: '18px',
        color: '#0f2d4d',
        zIndex: 1000,
      }}
      onClick={() => navigate('/cart')}
    >
      🛒 {/* Bootstrap Badge - displays item count for cart */}
      <span className="badge bg-danger rounded-pill">{itemCount}</span>
        <strong>${totalAmount.toFixed(2)}</strong>
    </div>
  );
};

export default CartSummary;
