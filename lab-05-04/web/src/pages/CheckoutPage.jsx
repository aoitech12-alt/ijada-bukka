import { useState } from 'react';
import { useNavigate } from 'react-router';
import CheckoutForm from '../components/CheckoutForm.jsx';
import { ErrorMessage } from '../components/ui.jsx';
import { placeOrder, startPayment } from '../lib/api.js';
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
        payment: form.payment,
        email: form.payment === 'paystack' ? form.email : undefined,
        items: cart.map((line) => ({ id: line.id, quantity: line.quantity })),
      });
      clear();
      if (form.payment === 'paystack') {
        try {
          // Leave our site for Paystack's secure page. Paystack sends the
          // customer back to /orders/:id when they've paid.
          const { url } = await startPayment(order.id);
          window.location.assign(url);
          return;
        } catch {
          // The order IS saved; only the payment page failed to open.
          navigate(`/orders/${order.id}`, { state: { payFailed: true } });
          return;
        }
      }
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
