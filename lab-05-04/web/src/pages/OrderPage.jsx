import { useEffect, useState } from 'react';
import { useLocation, useParams, useSearchParams, Link } from 'react-router';
import { fetchOrder, startPayment, verifyPayment } from '../lib/api.js';
import { formatNaira } from '../lib/cart.js';
import { Button, Card, Loading, ErrorMessage } from '../components/ui.jsx';

const statusText = {
  new: 'Received. The kitchen will start soon.',
  cooking: 'Cooking now.',
  ready: 'Ready.',
  delivered: 'Delivered. Enjoy!',
  cancelled: 'Cancelled. Please call us if this is a surprise.',
};

export default function OrderPage() {
  const { id } = useParams();
  // Paystack adds ?reference=… when it sends the customer back.
  const [params] = useSearchParams();
  const backFromPaystack = params.has('reference');
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [payError, setPayError] = useState(location.state?.payFailed ?? false);

  useEffect(() => {
    let ignore = false; // set when id changes or the page closes
    function load() {
      // Coming back from Paystack: ask our API to check with Paystack first.
      (backFromPaystack ? verifyPayment(id) : fetchOrder(id))
        .then((data) => { if (!ignore) setOrder(data); })
        .catch((err) => { if (!ignore) setError(err); });
    }
    load();
    const timer = setInterval(load, 15_000); // refresh the status every 15 s
    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [id, backFromPaystack]);

  async function payNow() {
    setPayError(false);
    try {
      const { url } = await startPayment(id);
      window.location.assign(url);
    } catch {
      setPayError(true);
    }
  }

  if (error) return <ErrorMessage>We couldn't find order {id}.</ErrorMessage>;
  if (!order) return <Loading>Loading your order…</Loading>;

  return (
    <Card as="section" aria-labelledby="order-heading" className="grid max-w-xl gap-2 border-green-300 bg-green-50">
      <h2 id="order-heading" className="text-2xl font-bold">Thank you, {order.name}! Order {order.id.slice(0, 8).toUpperCase()}</h2>
      <p><strong>Status:</strong> {statusText[order.status]}</p>
      <ul className="list-disc pl-5">
        {order.lines.map((line) => (
          <li key={line.id}>{line.quantity} × {line.name}</li>
        ))}
      </ul>
      <p>Total {formatNaira(order.total)} · {order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
      {order.paymentMethod === 'paystack' && (
        order.paymentStatus === 'paid'
          ? <p className="font-bold text-green-800">Paid online. Thank you!</p>
          : (
            <p>
              Not paid yet.{' '}
              <Button onClick={payNow}>Pay {formatNaira(order.total)} now</Button>
              {payError && (
                <span role="alert" className="mt-2 block font-semibold text-red-800">
                  Your order is saved, but we couldn't open the payment page. Try again, or pay when you collect.
                </span>
              )}
            </p>
          )
      )}
      <p><Link to="/">Back to the menu</Link></p>
    </Card>
  );
}
