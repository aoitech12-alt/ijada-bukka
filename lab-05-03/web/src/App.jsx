import { Routes, Route } from 'react-router';
import Layout from './components/Layout.jsx';
import RequireOwner from './components/RequireOwner.jsx';
import MenuPage from './pages/MenuPage.jsx';
import DishPage from './pages/DishPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import LoginPage from './pages/owner/LoginPage.jsx';
import OwnerOrdersPage from './pages/owner/OwnerOrdersPage.jsx';
import OwnerMenuPage from './pages/owner/OwnerMenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<MenuPage />} />
        <Route path="dish/:id" element={<DishPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders/:id" element={<OrderPage />} />
        <Route path="owner/login" element={<LoginPage />} />
        {/* Everything inside RequireOwner needs a logged-in owner */}
        <Route path="owner" element={<RequireOwner />}>
          <Route index element={<OwnerOrdersPage />} />
          <Route path="menu" element={<OwnerMenuPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
