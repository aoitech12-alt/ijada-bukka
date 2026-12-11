import DishCard from './DishCard.jsx';

export default function MenuSection({ title, dishes }) {
  const headingId = `section-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section aria-labelledby={headingId} className="mb-8">
      <h3 id={headingId} className="mb-3 text-xl font-bold">{title}</h3>
      {/* 1 column on phones, 2 from 640 px, 3 from 1024 px */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((dish) => (
          <li key={dish.id}><DishCard dish={dish} /></li>
        ))}
      </ul>
    </section>
  );
}
