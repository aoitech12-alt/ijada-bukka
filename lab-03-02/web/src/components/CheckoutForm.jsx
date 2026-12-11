import { useState } from 'react';
import { formatNaira, subtotal, deliveryFee, orderTotal } from '../cart.js';
import { validateCheckout } from '../validation.js';

// Declared outside CheckoutForm: a component defined inside another one is
// re-created on every render and loses its state.
function ErrorText({ name, errors }) {
  return errors[name] ? <p id={`${name}-error`} className="errors">{errors[name]}</p> : null;
}

const empty = { name: '', phone: '', fulfilment: 'pickup', address: '', note: '' };

export default function CheckoutForm({ cart, onBack, onPlaced }) {
  // A "controlled" form: React state holds every field's value.
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateCheckout(form, cart);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onPlaced({
      name: form.name.trim(),
      fulfilment: form.fulfilment,
      total: formatNaira(orderTotal(cart, form.fulfilment)),
    });
  }

  // Helper so every input gets an id, its error message, and aria links.
  function fieldProps(name) {
    return {
      id: name,
      name,
      value: form[name],
      onChange: handleChange,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
  }

  return (
    <section aria-labelledby="checkout-heading">
      <h2 id="checkout-heading">Checkout</h2>

      <div className="summary">
        <ul className="cart-lines">
          {cart.map((line) => (
            <li key={line.id}>
              {line.quantity} × {line.name}: {formatNaira(line.price * line.quantity)}
            </li>
          ))}
        </ul>
        <dl className="totals">
          <dt>Subtotal</dt><dd>{formatNaira(subtotal(cart))}</dd>
          <dt>Delivery</dt><dd>{formatNaira(deliveryFee(cart, form.fulfilment))}</dd>
          <dt>Total</dt><dd>{formatNaira(orderTotal(cart, form.fulfilment))}</dd>
        </dl>
        <ErrorText name="cart" errors={errors} />
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Full name *</label>
        <input type="text" autoComplete="name" {...fieldProps('name')} />
        <ErrorText name="name" errors={errors} />

        <label htmlFor="phone">Phone number *</label>
        <input type="tel" inputMode="tel" autoComplete="tel" {...fieldProps('phone')} />
        <ErrorText name="phone" errors={errors} />

        <fieldset>
          <legend>Pickup or delivery? *</legend>
          <label>
            <input type="radio" name="fulfilment" value="pickup"
              checked={form.fulfilment === 'pickup'} onChange={handleChange} />
            {' '}Pickup from the bukka (free)
          </label>
          <label>
            <input type="radio" name="fulfilment" value="delivery"
              checked={form.fulfilment === 'delivery'} onChange={handleChange} />
            {' '}Delivery in Yaba and Surulere (₦1,000, free from ₦15,000)
          </label>
        </fieldset>

        {form.fulfilment === 'delivery' && (
          <>
            <label htmlFor="address">Delivery address *</label>
            <textarea rows="3" autoComplete="street-address" {...fieldProps('address')} />
            <ErrorText name="address" errors={errors} />
          </>
        )}

        <label htmlFor="note">Anything we should know?</label>
        <textarea rows="3" maxLength="300" placeholder="Less pepper, extra plantain…" {...fieldProps('note')} />

        <div className="actions">
          <button type="button" className="secondary" onClick={onBack}>Back to the menu</button>
          <button type="submit">Place order</button>
        </div>
      </form>
    </section>
  );
}
