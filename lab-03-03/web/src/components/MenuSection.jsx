import DishCard from './DishCard.jsx';

// A heading and a list of dishes. `title` and `dishes` are props: values
// the parent passes in, like arguments to a function.
export default function MenuSection({ title, dishes, onAdd }) {
  const headingId = `section-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId}>{title}</h3>
      <ul className="menu">
        {dishes.map((dish) => (
          // `key` helps React tell list items apart when the list changes.
          <li key={dish.id}>
            <DishCard dish={dish} onAdd={onAdd} />
          </li>
        ))}
      </ul>
    </section>
  );
}
