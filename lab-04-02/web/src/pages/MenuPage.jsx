import MenuSection from '../components/MenuSection.jsx';
import { ButtonLink, Loading, ErrorMessage } from '../components/ui.jsx';
import { useMenu } from '../hooks/useMenu.js';

const sections = [
  { category: 'mains', title: 'Main dishes' },
  { category: 'sides', title: 'Sides and small chops' },
  { category: 'drinks', title: 'Drinks' },
];

export default function MenuPage() {
  const { menu, loading, error, retry } = useMenu();
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Menu</h2>
      {loading && <Loading>Loading the menu…</Loading>}
      {error && (
        <ErrorMessage onRetry={retry}>We couldn't load the menu. Check your connection.</ErrorMessage>
      )}
      {!loading && !error && sections.map((section) => (
        <MenuSection
          key={section.category}
          title={section.title}
          dishes={menu.filter((dish) => dish.category === section.category)}
        />
      ))}
      <ButtonLink to="/cart">Go to your order</ButtonLink>
    </>
  );
}
