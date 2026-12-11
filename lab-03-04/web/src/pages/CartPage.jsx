import { useNavigate } from 'react-router';
import Cart from '../components/Cart.jsx';

export default function CartPage() {
  const navigate = useNavigate();
  return <Cart onCheckout={() => navigate('/checkout')} />;
}
