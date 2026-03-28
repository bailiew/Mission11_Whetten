import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import type { CartItem } from '../types/CartItem';

// Lets the user choose a quantity and add a book to the cart
function AddToCartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { title, bookId, price } = useParams();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState<number>(1);

  const handleAddToCart = () => {
    const newItem: CartItem = {
      bookId: Number(bookId),
      title: title || 'No Book Found',
      price: Number(price),
      quantity,
    };
    addToCart(newItem);
    // Forward pageNum/pageSize state so CartPage can navigate back to the right page
    navigate('/cart', { state: location.state });
  };

  return (
    <div className="container py-4" style={{ maxWidth: '720px' }}>
      <Header />
      <div className="card" style={{ borderRadius: '12px', border: '1px solid #d9e2ec', boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }}>
        <div className="card-body">
          <h3 className="fw-semibold mb-3" style={{ color: '#0f2d4d' }}>{title}</h3>
          <p style={{ color: '#334155' }}>Price: <strong>${Number(price).toFixed(2)}</strong></p>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{ color: '#1e3a5f' }}>Quantity</label>
            <input
              type="number"
              className="form-control"
              style={{ maxWidth: '120px', borderRadius: '8px', border: '1px solid #b9c7d6' }}
              placeholder="Enter quantity"
              value={quantity}
              onChange={(x) => setQuantity(Number(x.target.value))}
            />
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-success" onClick={handleAddToCart}>Add to Cart</button>
            <button className="btn btn-outline-primary" onClick={() => navigate(-1)}>Go Back</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddToCartPage;
