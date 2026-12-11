import { useParams, Link } from 'react-router';
import { AddButton } from '../components/DishCard.jsx';
import { Loading, ErrorMessage } from '../components/Status.jsx';
import { useMenu } from '../useMenu.js';
import { formatNaira } from '../cart.js';

export default function DishPage({ onAdd }) {
  const { id } = useParams(); // the ":id" part of /dish/:id
  const { menu, loading, error, retry } = useMenu();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={retry}>We couldn't load this dish.</ErrorMessage>;

  const dish = menu.find((d) => d.id === id);
  if (!dish) {
    return (
      <>
        <h2>Dish not found</h2>
        <p><Link to="/">Back to the menu</Link></p>
      </>
    );
  }

  return (
    <article className="dish dish-page">
      {dish.image && <img src={dish.image} alt={dish.name} width="400" height="300" />}
      <h2>{dish.name}</h2>
      {dish.description && <p>{dish.description}</p>}
      <p className="price">{formatNaira(dish.price)}</p>
      <AddButton dish={dish} onAdd={onAdd} />
      <p><Link to="/">Back to the menu</Link></p>
    </article>
  );
}
