import { useState } from 'react';
import { useNavigate } from 'react-router';
import CheckoutForm from '../components/CheckoutForm.jsx';
import { ErrorMessage } from '../components/Status.jsx';
import { placeOrder } from '../api.js';
import { orderTotal } from '../cart.js';

export default function CheckoutPage({ cart, onPlaced }) {
  const navigate = useNavigate();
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
      onPlaced();
      navigate(`/orders/${order.id}`); // go to the new order's page
    } catch {
      setError('We couldn\'t place your order. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <CheckoutForm cart={cart} onSubmit={handleSubmit} submitting={submitting} />
    </>
  );
}
