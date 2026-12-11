import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import CartProvider from '../context/CartProvider.jsx';
import DishCard from './DishCard.jsx';
import Cart from './Cart.jsx';

const jollof = { id: 'jollof', name: 'Jollof rice and chicken', price: 3500, available: true, description: '', image: null };
const ofada = { id: 'ofada', name: 'Ofada rice', price: 4000, available: false, description: '', image: null };

// Render the way the app does: inside the router and the cart provider.
function renderWithCart(ui) {
  return render(<MemoryRouter><CartProvider>{ui}</CartProvider></MemoryRouter>);
}

test('adding a dish shows it in the cart with the right subtotal', async () => {
  const user = userEvent.setup();
  renderWithCart(<><DishCard dish={jollof} /><Cart onCheckout={() => {}} /></>);

  expect(screen.getByText(/Nothing here yet/)).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Add Jollof rice and chicken to your order' }));
  await user.click(screen.getByRole('button', { name: 'One more Jollof rice and chicken' }));

  expect(screen.getByText('Subtotal:')).toHaveTextContent('Subtotal: ₦7,000');
  // …and it was saved for the next visit
  expect(JSON.parse(localStorage.getItem('bukka-cart'))[0].quantity).toBe(2);
});

test('a sold-out dish cannot be added', () => {
  renderWithCart(<DishCard dish={ofada} />);
  expect(screen.getByRole('button', { name: 'Sold out today' })).toBeDisabled();
});
