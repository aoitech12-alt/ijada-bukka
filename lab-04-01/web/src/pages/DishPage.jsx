import { useParams, Link } from 'react-router';
import { AddButton } from '../components/DishCard.jsx';
import { Card, Loading, ErrorMessage } from '../components/ui.jsx';
import { useMenu } from '../hooks/useMenu.js';
import { formatNaira } from '../lib/cart.js';

export default function DishPage() {
  const { id } = useParams();
  const { menu, loading, error, retry } = useMenu();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={retry}>We couldn't load this dish.</ErrorMessage>;

  const dish = menu.find((d) => d.id === id);
  if (!dish) {
    return (
      <>
        <h2 className="text-2xl font-bold">Dish not found</h2>
        <p><Link to="/">Back to the menu</Link></p>
      </>
    );
  }

  return (
    <Card as="article" className="grid max-w-xl gap-3">
      {dish.image && <img src={dish.image} alt={dish.name} width="400" height="300" className="w-full rounded-lg" />}
      <h2 className="text-2xl font-bold">{dish.name}</h2>
      {dish.description && <p className="text-muted">{dish.description}</p>}
      <p className="text-xl font-bold text-brand-dark">{formatNaira(dish.price)}</p>
      <AddButton dish={dish} className="justify-self-start" />
      <p><Link to="/">Back to the menu</Link></p>
    </Card>
  );
}
