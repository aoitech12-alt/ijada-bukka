// Small building blocks used all over the app, so every button and card
// looks the same. Change the look here once and it changes everywhere.
import { Link } from 'react-router';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 min-h-11 font-bold ' +
  'transition-colors disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600';
const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-white text-brand-dark border-2 border-brand hover:bg-cream',
};

export function Button({ variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link className={`${base} ${variants[variant]} no-underline ${className}`} {...props} />;
}

export function Card({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`rounded-xl border border-line bg-white p-4 ${className}`} {...props} />;
}

export function Loading({ children = 'Loading…' }) {
  return <Card as="p" role="status" className="border-dashed">{children}</Card>;
}

export function ErrorMessage({ children, onRetry }) {
  return (
    <Card as="p" role="alert" className="border-red-300 bg-red-50 text-red-900">
      {children}{' '}
      {onRetry && <Button variant="secondary" className="ml-2" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}

export function FieldError({ id, message }) {
  return message ? <p id={id} className="text-sm font-semibold text-red-800">{message}</p> : null;
}

export const inputClass =
  'w-full rounded-lg border border-stone-400 bg-white p-3 aria-invalid:border-red-700';
