import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import BooksPage from './pages/BooksPage'
import AddToCartPage from './pages/AddToCartPage'
import CartPage from './pages/CartPage'

function App() {
  return (
    <CartProvider>
      <Router>
        <Routes>
          <Route path="/" element={<BooksPage />} />
          <Route path="/AllBooks" element={<BooksPage />} />
          <Route path="/addToCart/:title/:bookId/:price" element={<AddToCartPage />} />
          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </Router>
    </CartProvider>
  )
}

export default App
