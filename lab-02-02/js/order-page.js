// The order page: show the cart, total it with delivery, check the form.
import { subtotal, deliveryFee, orderTotal, formatNaira } from './cart.js';
import { loadCart, clearCart } from './storage.js';

const cart = loadCart();
const form = document.querySelector('#order-form');

function fulfilment() {
  return form.elements.fulfilment.value; // "pickup" or "delivery"
}

function renderSummary() {
  const lines = document.querySelector('#summary-lines');
  lines.replaceChildren(
    ...cart.map((line) => {
      const li = document.createElement('li');
      li.textContent = `${line.quantity} × ${line.name}: ${formatNaira(line.price * line.quantity)}`;
      return li;
    }),
  );
  document.querySelector('#sum-subtotal').textContent = formatNaira(subtotal(cart));
  document.querySelector('#sum-delivery').textContent = formatNaira(deliveryFee(cart, fulfilment()));
  document.querySelector('#sum-total').textContent = formatNaira(orderTotal(cart, fulfilment()));
  form.elements.address.required = fulfilment() === 'delivery';
}

// Returns a list of problems; an empty list means the form is fine.
function validate() {
  const problems = [];
  const { name, phone, address } = form.elements;
  if (cart.length === 0) problems.push('Your order is empty. Add something from the menu.');
  if (name.value.trim().length < 2) problems.push('Enter your full name.');
  if (!/^0[789][01]\d{8}$/.test(phone.value.trim())) {
    problems.push('Enter an 11-digit phone number, like 08031234567.');
  }
  if (fulfilment() === 'delivery' && address.value.trim().length < 10) {
    problems.push('Enter a delivery address.');
  }
  return problems;
}

form.addEventListener('change', renderSummary);

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stay on this page; there is no server yet
  const problems = validate();
  const errors = document.querySelector('#form-errors');
  errors.textContent = problems.join(' ');
  if (problems.length) return;

  const total = formatNaira(orderTotal(cart, fulfilment()));
  document.querySelector('#confirm-text').textContent =
    `${form.elements.name.value.trim()}, we've got your order (${total}). ` +
    (fulfilment() === 'delivery'
      ? 'We\'ll call you before the rider leaves.'
      : 'We\'ll call you when it\'s ready to pick up.');
  clearCart();
  form.hidden = true;
  document.querySelector('.summary').hidden = true;
  const confirmation = document.querySelector('#confirmation');
  confirmation.hidden = false;
  confirmation.focus(); // move keyboard and screen-reader focus to the message
});

renderSummary();
