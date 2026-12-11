import { useState } from 'react';
import { useNavigate } from 'react-router';
import CheckoutForm from '../components/CheckoutForm.jsx';
import { ErrorMessage } from '../components/ui.jsx';
import { placeOrder } from '../lib/api.js';
import { orderTotal } from '../lib/cart.js';
import { useCart } from '../hooks/useCart.js';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(form) {
    setSubmitting(true);
    setError(null);
    try {
      const order = await placeOrder({
        name: form.name.trim(),
        phone: form.phone.trim(),
        fulfilment: form.fulfilment,
        address: form.address.trim(),
        note: form.note.trim(),
        lines: cart,
        total: orderTotal(cart, form.fulfilment),
      });
      clear();
      navigate(`/orders/${order.id}`);
    } catch {
      setError("We couldn't place your order. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-4">
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <CheckoutForm onSubmit={handleSubmit} submitting={submitting} />
    </div>
  );
}
