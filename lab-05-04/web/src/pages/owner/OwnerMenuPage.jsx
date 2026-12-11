import { useState } from 'react';
import { Link } from 'react-router';
import { useMenu } from '../../hooks/useMenu.js';
import { updateDish, uploadDishPhoto } from '../../lib/api.js';
import { formatNaira } from '../../lib/cart.js';
import { Button, Card, ErrorMessage, Loading, inputClass } from '../../components/ui.jsx';

export default function OwnerMenuPage() {
  const { menu, loading, error, retry } = useMenu();
  const [saveError, setSaveError] = useState(null);

  async function save(dish, changes) {
    setSaveError(null);
    try {
      await (changes instanceof File ? uploadDishPhoto(dish.id, changes) : updateDish(dish.id, changes));
      retry(); // reload the menu to show the change
    } catch (err) {
      setSaveError(`${dish.name}: ${Object.values(err.fields)[0] ?? err.message}`);
    }
  }

  return (
    <section aria-labelledby="menu-heading" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="menu-heading" className="text-2xl font-bold">Edit the menu</h2>
        <Link to="/owner">Back to orders</Link>
      </div>
      {saveError && <ErrorMessage>{saveError}</ErrorMessage>}
      {loading && <Loading />}
      {error && <ErrorMessage onRetry={retry}>We couldn't load the menu.</ErrorMessage>}
      <ul className="grid gap-3">
        {menu.map((dish) => (
          <li key={dish.id}>
            <DishRow dish={dish} onSave={save} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DishRow({ dish, onSave }) {
  const [price, setPrice] = useState(String(dish.price));
  const id = `price-${dish.id}`;
  return (
    <Card className="flex flex-wrap items-center gap-3">
      {dish.image
        ? <img src={dish.image} alt="" width="64" height="48" className="h-12 w-16 rounded object-cover" />
        : <span className="h-12 w-16 rounded bg-cream" aria-hidden="true" />}
      <span className="flex-1 basis-48 font-semibold">{dish.name}</span>
      <label className="cursor-pointer text-sm font-semibold text-brand-dark underline">
        {dish.image ? 'Change photo' : 'Add photo'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={(e) => e.target.files[0] && onSave(dish, e.target.files[0])} />
      </label>
      <label htmlFor={id} className="sr-only">Price of {dish.name} in naira</label>
      <span className="inline-flex items-center gap-1">
        ₦<input id={id} inputMode="numeric" className={`${inputClass} w-28`} value={price}
          onChange={(e) => setPrice(e.target.value)} />
      </span>
      <Button variant="secondary" disabled={Number(price) === dish.price}
        onClick={() => onSave(dish, { price: Number(price) })}>
        Save price
      </Button>
      <Button variant={dish.available ? 'secondary' : 'primary'}
        onClick={() => onSave(dish, { available: !dish.available })}>
        {dish.available ? 'Mark sold out' : `Back on (${formatNaira(dish.price)})`}
      </Button>
    </Card>
  );
}
