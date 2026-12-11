import { Link } from 'react-router';
import { Button, Card } from './ui.jsx';
import { formatNaira } from '../lib/cart.js';
import { useCart } from '../hooks/useCart.js';

export default function DishCard({ dish }) {
  return (
    <Card as="article" className="flex h-full flex-col">
      {dish.image && (
        <img src={dish.image} alt="" width="400" height="300" className="mb-3 w-full rounded-lg" />
      )}
      <h4 className="text-lg font-bold">
        <Link to={`/dish/${dish.id}`} className="text-ink hover:text-brand">{dish.name}</Link>
      </h4>
      {dish.description && <p className="mt-1 text-muted">{dish.description}</p>}
      <p className="mt-auto pt-2 text-lg font-bold text-brand-dark">{formatNaira(dish.price)}</p>
      <AddButton dish={dish} className="mt-3 self-start" />
    </Card>
  );
}

export function AddButton({ dish, className = '' }) {
  const { add } = useCart();
  return (
    <Button
      className={className}
      disabled={!dish.available}
      onClick={() => add(dish)}
      aria-label={dish.available ? `Add ${dish.name} to your order` : undefined}
    >
      {dish.available ? 'Add' : 'Sold out today'}
    </Button>
  );
}
