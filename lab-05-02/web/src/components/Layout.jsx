import { Link, NavLink, Outlet } from 'react-router';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { itemCount } from '../lib/cart.js';

const YEAR = new Date().getFullYear();

const navClass = ({ isActive }) =>
  'rounded-full border border-white/50 px-4 py-1.5 no-underline ' +
  (isActive ? 'bg-white text-brand-dark' : 'text-white hover:bg-white/10');

export default function Layout() {
  const { cart } = useCart();
  const { owner, logout } = useAuth();
  return (
    <>
      <a href="#main" className="absolute -left-[999px] focus:left-4 focus:top-4 focus:z-10 focus:bg-white focus:p-2">
        Skip to the main content
      </a>
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4 lg:p-6">
          <div>
            <h1 className="text-2xl font-bold lg:text-3xl">
              <Link to="/" className="text-white no-underline">Mama Titi's Bukka</Link>
            </h1>
            <p className="text-sm text-white/90">Home-cooked Nigerian food in Yaba, Lagos · Mon–Sat, 10 am – 9 pm</p>
          </div>
          <nav aria-label="Main">
            <ul className="flex gap-2">
              <li><NavLink to="/" end className={navClass}>Menu</NavLink></li>
              <li><NavLink to="/cart" className={navClass}>Your order ({itemCount(cart)})</NavLink></li>
              {owner && <li><NavLink to="/owner" className={navClass}>Orders</NavLink></li>}
              {owner && (
                <li>
                  <button type="button" onClick={logout} className={navClass({ isActive: false })}>
                    Log out
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl p-4 lg:p-6">
        <Outlet />
      </main>

      <footer className="border-t border-line p-4 text-center text-sm text-muted">
        <address className="not-italic">12 Herbert Macaulay Way, Yaba, Lagos</address>
        <p>© {YEAR} Mama Titi's Bukka. A practice project from the Ijada Full-Stack Web Development course.</p>
        <p><Link to="/owner/login" className="text-muted">Owner login</Link></p>
      </footer>
    </>
  );
}
