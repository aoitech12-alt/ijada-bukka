import { formatNaira, subtotal, itemCount } from '../cart.js';

export default function Cart({ cart, onQuantity, onCheckout }) {
  return (
    <aside className="cart" aria-labelledby="cart-heading">
      <h2 id="cart-heading">Your order</h2>
      {cart.length === 0 ? (
        <p>Nothing here yet. Tap "Add" on a dish.</p>
      ) : (
        <>
          <ul className="cart-lines">
            {cart.map((line) => (
              <li key={line.id}>
                <span className="line-name">{line.name}</span>
                <span className="qty">
                  <button type="button" aria-label={`One less ${line.name}`}
                    onClick={() => onQuantity(line.id, line.quantity - 1)}>−</button>
                  <span>{line.quantity}</span>
                  <button type="button" aria-label={`One more ${line.name}`}
                    onClick={() => onQuantity(line.id, line.quantity + 1)}>+</button>
                </span>
                <span className="line-price">{formatNaira(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="cart-total">
            Subtotal: <strong>{formatNaira(subtotal(cart))}</strong>
          </p>
          <button type="button" onClick={onCheckout}>Checkout</button>
        </>
      )}
      {/* Screen readers announce changes here */}
      <p className="visually-hidden" aria-live="polite">
        {itemCount(cart)} items in your order, {formatNaira(subtotal(cart))}
      </p>
    </aside>
  );
}
