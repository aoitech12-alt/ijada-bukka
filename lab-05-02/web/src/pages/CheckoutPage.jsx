import { useState } from 'react';
import { useNavigate } from 'react-router';
import CheckoutForm from '../components/CheckoutForm.jsx';
import { ErrorMessage } from '../components/ui.jsx';
import { placeOrder } from '../lib/api.js';
import { useCart } from '../hooks/useCart.js';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  async function handleSubmit(form) {
    setSubmitting(true);
    setError(null);
    setServerErrors({});
    try {
      // Only ids and quantities: the API looks up the prices itself.
      const order = await placeOrder({
        name: form.name,
        phone: form.phone,
        fulfilment: form.fulfilment,
        address: form.fulfilment === 'delivery' ? form.address : undefined,
        note: form.note,
        items: cart.map((line) => ({ id: line.id, quantity: line.quantity })),
      });
      clear();
      navigate(`/orders/${order.id}`);
    } catch (err) {
      setServerErrors(err.fields ?? {});
      setError(err.status === 400 ? err.message : "We couldn't place your order. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-4">
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <CheckoutForm onSubmit={handleSubmit} submitting={submitting} serverErrors={serverErrors} />
    </div>
  );
}
