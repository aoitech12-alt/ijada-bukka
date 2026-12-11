import { expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import CartProvider from '../context/CartProvider.jsx';
import CheckoutForm from './CheckoutForm.jsx';

function setup() {
  localStorage.setItem('bukka-cart', JSON.stringify([{ id: 'jollof', name: 'Jollof rice and chicken', price: 3500, quantity: 1 }]));
  const onSubmit = vi.fn(); // a fake function that records how it was called
  render(<MemoryRouter><CartProvider><CheckoutForm onSubmit={onSubmit} /></CartProvider></MemoryRouter>);
  return { user: userEvent.setup(), onSubmit };
}

test('shows errors and does not submit an empty form', async () => {
  const { user, onSubmit } = setup();
  await user.click(screen.getByRole('button', { name: 'Place order' }));
  expect(screen.getByText('Enter your full name.')).toBeInTheDocument();
  expect(screen.getByLabelText('Full name *')).toHaveAttribute('aria-invalid', 'true');
  expect(onSubmit).not.toHaveBeenCalled();
});

test('delivery adds ₦1,000 and asks for an address', async () => {
  const { user, onSubmit } = setup();
  await user.type(screen.getByLabelText('Full name *'), 'Ada Okafor');
  await user.type(screen.getByLabelText('Phone number *'), '08031234567');
  await user.click(screen.getByLabelText(/Delivery in Yaba/));
  expect(screen.getByText('₦4,500')).toBeInTheDocument(); // total with delivery

  await user.type(screen.getByLabelText('Delivery address *'), '3 Commercial Avenue, Yaba');
  await user.click(screen.getByRole('button', { name: 'Place order' }));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ fulfilment: 'delivery', phone: '08031234567' }));
});
