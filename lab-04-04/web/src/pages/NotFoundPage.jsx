import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <>
      <h2 className="text-2xl font-bold">Page not found</h2>
      <p>That page doesn't exist. <Link to="/">See the menu</Link>.</p>
    </>
  );
}
