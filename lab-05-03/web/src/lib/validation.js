// Checks the checkout form. Returns { fieldName: 'message' } for each
// problem; an empty object means everything is fine.
export function validateCheckout(form, cart) {
  const errors = {};
  if (cart.length === 0) errors.cart = 'Your order is empty. Add something from the menu.';
  if (form.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!/^0[789][01]\d{8}$/.test(form.phone.trim())) {
    errors.phone = 'Enter an 11-digit phone number, like 08031234567.';
  }
  if (form.fulfilment === 'delivery' && form.address.trim().length < 10) {
    errors.address = 'Enter a delivery address.';
  }
  if (form.payment === 'paystack' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter your email for the Paystack receipt.';
  }
  return errors;
}
