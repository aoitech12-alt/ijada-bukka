// Loading and error messages, the same everywhere.
export function Loading({ children = 'Loading…' }) {
  return <p className="menu-status" role="status">{children}</p>;
}

export function ErrorMessage({ children, onRetry }) {
  return (
    <p className="menu-status" role="alert">
      {children}{' '}
      {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
    </p>
  );
}
