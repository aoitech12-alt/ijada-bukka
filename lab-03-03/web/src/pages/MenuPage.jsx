import { Link } from 'react-router';
import MenuSection from '../components/MenuSection.jsx';
import { Loading, ErrorMessage } from '../components/Status.jsx';
import { useMenu } from '../useMenu.js';

const sections = [
  { category: 'mains', title: 'Main dishes' },
  { category: 'sides', title: 'Sides and small chops' },
  { category: 'drinks', title: 'Drinks' },
];

export default function MenuPage({ onAdd }) {
  const { menu, loading, error, retry } = useMenu();

  return (
    <>
      <h2>Menu</h2>
      {loading && <Loading>Loading the menu…</Loading>}
      {error && (
        <ErrorMessage onRetry={retry}>
          We couldn't load the menu. Check your connection.
        </ErrorMessage>
      )}
      {!loading && !error && sections.map((section) => (
        <MenuSection
          key={section.category}
          title={section.title}
          dishes={menu.filter((dish) => dish.category === section.category)}
          onAdd={onAdd}
        />
      ))}
      <p><Link to="/cart" className="button">Go to your order</Link></p>
    </>
  );
}
