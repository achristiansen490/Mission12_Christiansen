import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import BooksPage from './pages/BooksPage';
import CartPage from './pages/CartPage';
import BookFormPage from './pages/BookFormPage';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BooksPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/books/new" element={<BookFormPage />} />
          <Route path="/books/edit/:bookId" element={<BookFormPage />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
