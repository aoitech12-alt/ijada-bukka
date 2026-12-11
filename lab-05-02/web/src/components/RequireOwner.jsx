import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { Loading } from './ui.jsx';

// Shows the owner pages only to a logged-in owner. This is for a good
// experience; the real protection is on the API (requireOwner), because
// anyone can change the JavaScript running in their own browser.
export default function RequireOwner() {
  const { owner, checking } = useAuth();
  const location = useLocation();
  if (checking) return <Loading />;
  if (!owner) return <Navigate to="/owner/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
