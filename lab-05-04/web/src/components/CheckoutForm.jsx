import { useState } from 'react';
import { Button, ButtonLink, Card, FieldError, inputClass } from './ui.jsx';
import { formatNaira, subtotal, deliveryFee, orderTotal } from '../lib/cart.js';
import { validateCheckout } from '../lib/validation.js';
import { useCart } from '../hooks/useCart.js';

const empty = { name: '', phone: '', fulfilment: 'pickup', address: '', note: '', payment: 'cash', email: '' };

export default function CheckoutForm({ onSubmit, submitting, serverErrors = {} }) {
  const { cart } = useCart();
  const [form, setForm] = useState(empty);
  const [localErrors, setErrors] = useState({});
  // Errors found in the browser first; errors from the API after a submit.
  const errors = { ...serverErrors, ...localErrors };

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateCheckout(form, cart);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(form);
  }

  function fieldProps(name) {
    return {
      id: name,
      name,
      value: form[name],
      onChange: handleChange,
      className: inputClass,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
  }

  const label = 'font-semibold';

  return (
    <section aria-labelledby="checkout-heading" className="grid max-w-xl gap-6">
      <h2 id="checkout-heading" className="text-2xl font-bold">Checkout</h2>

      <Card>
        <ul className="mb-3">
          {cart.map((line) => (
            <li key={line.id}>{line.quantity} × {line.name}: {formatNaira(line.price * line.quantity)}</li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
          <dt>Subtotal</dt><dd className="text-right font-bold">{formatNaira(subtotal(cart))}</dd>
          <dt>Delivery</dt><dd className="text-right font-bold">{formatNaira(deliveryFee(cart, form.fulfilment))}</dd>
          <dt>Total</dt><dd className="text-right font-bold">{formatNaira(orderTotal(cart, form.fulfilment))}</dd>
        </dl>
        <FieldError id="cart-error" message={errors.cart} />
      </Card>

      <form onSubmit={handleSubmit} noValidate className="grid gap-3">
        <label htmlFor="name" className={label}>Full name *</label>
        <input type="text" autoComplete="name" {...fieldProps('name')} />
        <FieldError id="name-error" message={errors.name} />

        <label htmlFor="phone" className={label}>Phone number *</label>
        <input type="tel" inputMode="tel" autoComplete="tel" {...fieldProps('phone')} />
        <FieldError id="phone-error" message={errors.phone} />

        <fieldset className="grid gap-2 rounded-xl border border-line p-4">
          <legend className="px-1 font-bold">Pickup or delivery? *</legend>
          {[
            ['pickup', 'Pickup from the bukka (free)'],
            ['delivery', 'Delivery in Yaba and Surulere (₦1,000, free from ₦15,000)'],
          ].map(([value, text]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="fulfilment" value={value} className="size-5 accent-brand"
                checked={form.fulfilment === value} onChange={handleChange} />
              {text}
            </label>
          ))}
        </fieldset>

        {form.fulfilment === 'delivery' && (
          <>
            <label htmlFor="address" className={label}>Delivery address *</label>
            <textarea rows="3" autoComplete="street-address" {...fieldProps('address')} />
            <FieldError id="address-error" message={errors.address} />
          </>
        )}

        <fieldset className="grid gap-2 rounded-xl border border-line p-4">
          <legend className="px-1 font-bold">How will you pay? *</legend>
          {[
            ['cash', form.fulfilment === 'delivery' ? 'Cash or transfer to the rider' : 'Cash or transfer when you pick up'],
            ['paystack', 'Pay now online (card, bank transfer or USSD with Paystack)'],
          ].map(([value, text]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="payment" value={value} className="size-5 accent-brand"
                checked={form.payment === value} onChange={handleChange} />
              {text}
            </label>
          ))}
        </fieldset>

        {form.payment === 'paystack' && (
          <>
            <label htmlFor="email" className={label}>Email for your receipt *</label>
            <input type="email" autoComplete="email" {...fieldProps('email')} />
            <FieldError id="email-error" message={errors.email} />
          </>
        )}

        <label htmlFor="note" className={label}>Anything we should know?</label>
        <textarea rows="3" maxLength="300" placeholder="Less pepper, extra plantain…" {...fieldProps('note')} />

        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/" variant="secondary">Back to the menu</ButtonLink>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Placing your order…' : form.payment === 'paystack' ? 'Place order and pay' : 'Place order'}
          </Button>
        </div>
      </form>
    </section>
  );
}
