import Header from './components/Header.jsx';
import MenuSection from './components/MenuSection.jsx';
import Footer from './components/Footer.jsx';
import { menu } from './data/menu.js';

const sections = [
  { category: 'mains', title: 'Main dishes' },
  { category: 'sides', title: 'Sides and small chops' },
  { category: 'drinks', title: 'Drinks' },
];

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to the menu</a>
      <Header />
      <main id="main">
        <h2>Menu</h2>
        {sections.map((section) => (
          <MenuSection
            key={section.category}
            title={section.title}
            dishes={menu.filter((dish) => dish.category === section.category)}
          />
        ))}
      </main>
      <Footer />
    </>
  );
}
