import { Button, Card } from './ui.jsx';
import { formatNaira, subtotal, itemCount } from '../lib/cart.js';
import { useCart } from '../hooks/useCart.js';

export default function Cart({ onCheckout }) {
  const { cart, changeQuantity } = useCart();
  return (
    <Card as="section" aria-labelledby="cart-heading" className="max-w-xl">
      <h2 id="cart-heading" className="mb-3 text-2xl font-bold">Your order</h2>
      {cart.length === 0 ? (
        <p className="text-muted">Nothing here yet. Tap "Add" on a dish.</p>
      ) : (
        <>
          <ul className="mb-4 divide-y divide-line">
            {cart.map((line) => (
              <li key={line.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="flex-1 basis-40">{line.name}</span>
                <span className="inline-flex items-center gap-2">
                  <QtyButton label={`One less ${line.name}`} onClick={() => changeQuantity(line.id, line.quantity - 1)}>−</QtyButton>
                  <span className="w-6 text-center">{line.quantity}</span>
                  <QtyButton label={`One more ${line.name}`} onClick={() => changeQuantity(line.id, line.quantity + 1)}>+</QtyButton>
                </span>
                <span className="w-20 text-right font-bold">{formatNaira(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mb-4 text-lg">Subtotal: <strong>{formatNaira(subtotal(cart))}</strong></p>
          <Button onClick={onCheckout}>Checkout</Button>
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {itemCount(cart)} items in your order, {formatNaira(subtotal(cart))}
      </p>
    </Card>
  );
}

function QtyButton({ label, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="size-9 rounded-full bg-brand font-bold text-white hover:bg-brand-dark"
      {...props}
    />
  );
}
