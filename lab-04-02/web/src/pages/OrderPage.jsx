import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { fetchOrder } from '../lib/api.js';
import { formatNaira } from '../lib/cart.js';
import { Card, Loading, ErrorMessage } from '../components/ui.jsx';

const statusText = {
  new: 'Received. The kitchen will start soon.',
  cooking: 'Cooking now.',
  ready: 'Ready.',
  delivered: 'Delivered. Enjoy!',
};

export default function OrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false; // set when id changes or the page closes
    fetchOrder(id)
      .then((data) => { if (!ignore) setOrder(data); })
      .catch((err) => { if (!ignore) setError(err); });
    return () => { ignore = true; };
  }, [id]);

  if (error) return <ErrorMessage>We couldn't find order {id}.</ErrorMessage>;
  if (!order) return <Loading>Loading your order…</Loading>;

  return (
    <Card as="section" aria-labelledby="order-heading" className="grid max-w-xl gap-2 border-green-300 bg-green-50">
      <h2 id="order-heading" className="text-2xl font-bold">Thank you, {order.name}! Order {order.id}</h2>
      <p><strong>Status:</strong> {statusText[order.status]}</p>
      <ul className="list-disc pl-5">
        {order.lines.map((line) => (
          <li key={line.id}>{line.quantity} × {line.name}</li>
        ))}
      </ul>
      <p>Total {formatNaira(order.total)} · {order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
      <p><Link to="/">Back to the menu</Link></p>
    </Card>
  );
}
