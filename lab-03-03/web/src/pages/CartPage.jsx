import { useNavigate } from 'react-router';
import Cart from '../components/Cart.jsx';

export default function CartPage({ cart, onQuantity }) {
  const navigate = useNavigate();
  return <Cart cart={cart} onQuantity={onQuantity} onCheckout={() => navigate('/checkout')} />;
}
