import { formatNaira } from '../cart.js';

export default function DishCard({ dish, onAdd }) {
  return (
    <article className="dish">
      {dish.image && (
        <img src={dish.image} alt={dish.name} width="400" height="300" />
      )}
      <h4>{dish.name}</h4>
      {dish.description && <p>{dish.description}</p>}
      <p className="price">{formatNaira(dish.price)}</p>
      <button
        type="button"
        disabled={!dish.available}
        onClick={() => onAdd(dish)}
        aria-label={dish.available ? `Add ${dish.name} to your order` : undefined}
      >
        {dish.available ? 'Add' : 'Sold out today'}
      </button>
    </article>
  );
}
