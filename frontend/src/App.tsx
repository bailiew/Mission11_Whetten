import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import BooksPage from './pages/BooksPage'
import AddToCartPage from './pages/AddToCartPage'
import CartPage from './pages/CartPage'
import AdminBooksPage from './pages/AdminBooksPage'

// Main app component — wraps everything in CartProvider for shared cart state and Router for navigation
function App() {
  return (
    <CartProvider>
      <Router>
        <Routes>
          <Route path="/" element={<BooksPage />} />
          <Route path="/AllBooks" element={<BooksPage />} />
          <Route path="/addToCart/:title/:bookId/:price" element={<AddToCartPage />} />
          <Route path="/cart" element={<CartPage />} />
          {/* Required Mission 13 admin route for add/edit/delete book management. */}
          <Route path="/adminbooks" element={<AdminBooksPage />} />
        </Routes>
      </Router>
    </CartProvider>
  )
}

export default App
