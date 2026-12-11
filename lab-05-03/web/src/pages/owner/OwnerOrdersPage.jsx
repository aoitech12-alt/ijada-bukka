import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchOwnerOrders, setOrderStatus } from '../../lib/api.js';
import { formatNaira } from '../../lib/cart.js';
import { Button, Card, ErrorMessage, Loading } from '../../components/ui.jsx';

const FILTERS = [
  ['new', 'New'], ['cooking', 'Cooking'], ['ready', 'Ready'],
  ['delivered', 'Delivered'], ['', 'All'],
];
// The one button each status offers (cancel is separate).
const NEXT = { new: ['cooking', 'Start cooking'], cooking: ['ready', 'Mark ready'], ready: ['delivered', 'Mark delivered'] };

const time = (iso) =>
  new Date(iso).toLocaleString('en-NG', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' });

export default function OwnerOrdersPage() {
  const [status, setStatus] = useState('new');
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    fetchOwnerOrders(status).then(setOrders).catch(setError);
  }, [status]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 20_000); // check for new orders every 20 s
    return () => clearInterval(timer);
  }, [load]);

  async function move(order, next) {
    try {
      await setOrderStatus(order.id, next);
      load();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <section aria-labelledby="orders-heading" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="orders-heading" className="text-2xl font-bold">Orders</h2>
        <Link to="/owner/menu">Edit the menu</Link>
      </div>
      <div role="group" aria-label="Show orders" className="flex flex-wrap gap-2">
        {FILTERS.map(([value, label]) => (
          <Button key={label} variant={status === value ? 'primary' : 'secondary'}
            aria-pressed={status === value} onClick={() => { setOrders(null); setStatus(value); }}>
            {label}
          </Button>
        ))}
      </div>
      {error && <ErrorMessage>{error.message}</ErrorMessage>}
      {!orders && !error && <Loading>Loading orders…</Loading>}
      {orders?.length === 0 && <p className="text-muted">No orders here.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {orders?.map((order) => (
          <li key={order.id}>
            <Card as="article" className="grid gap-2">
              <h3 className="font-bold">{order.name} · {formatNaira(order.total)}</h3>
              <p className="text-sm text-muted">
                {time(order.createdAt)} · {order.fulfilment === 'delivery' ? `Delivery to ${order.address}` : 'Pickup'} ·{' '}
                <a href={`tel:${order.phone}`}>{order.phone}</a>
              </p>
              <ul className="list-disc pl-5">
                {order.lines.map((l) => <li key={l.name}>{l.quantity} × {l.name}</li>)}
              </ul>
              {order.note && <p className="italic">"{order.note}"</p>}
              <p>
                Status: <strong>{order.status}</strong> ·{' '}
                {order.paymentMethod === 'cash'
                  ? 'Cash on collection'
                  : order.paymentStatus === 'paid' ? 'Paid online ✓' : 'Online payment not received yet'}
              </p>
              <div className="flex flex-wrap gap-2">
                {NEXT[order.status] && (
                  <Button onClick={() => move(order, NEXT[order.status][0])}>{NEXT[order.status][1]}</Button>
                )}
                {['new', 'cooking'].includes(order.status) && (
                  <Button variant="secondary" onClick={() => move(order, 'cancelled')}>Cancel</Button>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
