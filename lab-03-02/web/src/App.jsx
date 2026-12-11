import { useState } from 'react';
import Header from './components/Header.jsx';
import MenuSection from './components/MenuSection.jsx';
import Cart from './components/Cart.jsx';
import CheckoutForm from './components/CheckoutForm.jsx';
import Footer from './components/Footer.jsx';
import { menu } from './data/menu.js';
import { addItem, setQuantity } from './cart.js';
import { loadCart, saveCart, clearCart } from './storage.js';

const sections = [
  { category: 'mains', title: 'Main dishes' },
  { category: 'sides', title: 'Sides and small chops' },
  { category: 'drinks', title: 'Drinks' },
];

export default function App() {
  // State: values that change while the app runs. When they change,
  // React draws the page again with the new values.
  const [cart, setCart] = useState(loadCart); // read localStorage once, at start
  const [view, setView] = useState('menu');   // 'menu' | 'checkout' | 'done'
  const [confirmation, setConfirmation] = useState(null);

  function updateCart(newCart) {
    setCart(newCart);
    saveCart(newCart);
  }

  function handleAdd(dish) {
    updateCart(addItem(cart, dish));
  }

  function handleQuantity(id, quantity) {
    updateCart(setQuantity(cart, id, quantity));
  }

  function handleOrderPlaced(order) {
    setConfirmation(order);
    updateCart([]);
    clearCart();
    setView('done');
  }

  return (
    <>
      <a href="#main" className="skip-link">Skip to the main content</a>
      <Header />
      <main id="main">
        {view === 'menu' && (
          <div className="layout">
            <div>
              <h2>Menu</h2>
              {sections.map((section) => (
                <MenuSection
                  key={section.category}
                  title={section.title}
                  dishes={menu.filter((dish) => dish.category === section.category)}
                  onAdd={handleAdd}
                />
              ))}
            </div>
            <Cart cart={cart} onQuantity={handleQuantity} onCheckout={() => setView('checkout')} />
          </div>
        )}

        {view === 'checkout' && (
          <CheckoutForm cart={cart} onBack={() => setView('menu')} onPlaced={handleOrderPlaced} />
        )}

        {view === 'done' && confirmation && (
          <section className="confirmation" aria-labelledby="done-heading">
            <h2 id="done-heading">Thank you, {confirmation.name}! Your order is in.</h2>
            <p>
              Total {confirmation.total}.{' '}
              {confirmation.fulfilment === 'delivery'
                ? "We'll call you before the rider leaves."
                : "We'll call you when it's ready to pick up."}
            </p>
            <button type="button" onClick={() => setView('menu')}>Back to the menu</button>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
