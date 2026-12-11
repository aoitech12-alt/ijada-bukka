import { Link } from 'react-router';
import { formatNaira } from '../cart.js';

export default function DishCard({ dish, onAdd }) {
  return (
    <article className="dish">
      {dish.image && <img src={dish.image} alt="" width="400" height="300" />}
      <h4><Link to={`/dish/${dish.id}`}>{dish.name}</Link></h4>
      {dish.description && <p>{dish.description}</p>}
      <p className="price">{formatNaira(dish.price)}</p>
      <AddButton dish={dish} onAdd={onAdd} />
    </article>
  );
}

export function AddButton({ dish, onAdd }) {
  return (
    <button
      type="button"
      disabled={!dish.available}
      onClick={() => onAdd(dish)}
      aria-label={dish.available ? `Add ${dish.name} to your order` : undefined}
    >
      {dish.available ? 'Add' : 'Sold out today'}
    </button>
  );
}
