import { Link, NavLink } from 'react-router';

export default function Header({ count }) {
  return (
    <header>
      <h1><Link to="/" className="brand">Mama Titi's Bukka</Link></h1>
      <p>Home-cooked Nigerian food in Yaba, Lagos. Open Monday to Saturday, 10 am to 9 pm.</p>
      <nav aria-label="Main">
        <ul>
          {/* NavLink adds aria-current="page" to the link for the current page */}
          <li><NavLink to="/" end>Menu</NavLink></li>
          <li><NavLink to="/cart">Your order ({count})</NavLink></li>
        </ul>
      </nav>
    </header>
  );
}
