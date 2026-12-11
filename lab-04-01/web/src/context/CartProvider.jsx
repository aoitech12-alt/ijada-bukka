import { useState } from 'react';
import { CartContext } from './cart-context.js';
import { addItem, setQuantity } from '../lib/cart.js';
import { loadCart, saveCart } from '../lib/storage.js';

export default function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  function update(newCart) {
    setCart(newCart);
    saveCart(newCart);
  }

  const value = {
    cart,
    add: (dish) => update(addItem(cart, dish)),
    changeQuantity: (id, quantity) => update(setQuantity(cart, id, quantity)),
    clear: () => update([]),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
