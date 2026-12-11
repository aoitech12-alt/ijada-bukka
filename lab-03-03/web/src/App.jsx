import { useState } from 'react';
import { Routes, Route } from 'react-router';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MenuPage from './pages/MenuPage.jsx';
import DishPage from './pages/DishPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { addItem, setQuantity, itemCount } from './cart.js';
import { loadCart, saveCart } from './storage.js';

export default function App() {
  const [cart, setCart] = useState(loadCart);

  function updateCart(newCart) {
    setCart(newCart);
    saveCart(newCart);
  }
  const onAdd = (dish) => updateCart(addItem(cart, dish));
  const onQuantity = (id, quantity) => updateCart(setQuantity(cart, id, quantity));

  return (
    <>
      <a href="#main" className="skip-link">Skip to the main content</a>
      <Header count={itemCount(cart)} />
      <main id="main">
        <Routes>
          <Route path="/" element={<MenuPage onAdd={onAdd} />} />
          <Route path="/dish/:id" element={<DishPage onAdd={onAdd} />} />
          <Route path="/cart" element={<CartPage cart={cart} onQuantity={onQuantity} />} />
          <Route path="/checkout" element={<CheckoutPage cart={cart} onPlaced={() => updateCart([])} />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
