import { formatNaira } from '../cart.js';

export default function DishCard({ dish }) {
  return (
    <article className="dish">
      {dish.image && (
        <img src={dish.image} alt={dish.name} width="400" height="300" />
      )}
      <h4>{dish.name}</h4>
      {dish.description && <p>{dish.description}</p>}
      <p className="price">{formatNaira(dish.price)}</p>
      {/* No click handler yet: the cart comes back in Lab 3.2 with state. */}
      <button type="button" disabled={!dish.available}>
        {dish.available ? 'Add' : 'Sold out today'}
      </button>
    </article>
  );
}
