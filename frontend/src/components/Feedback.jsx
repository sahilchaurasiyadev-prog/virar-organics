export function Loading({ label = 'Loading…' }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function ErrorMessage({ children }) {
  return <div className="inline-error" role="alert">{children}</div>;
}

export function EmptyState({ title, children }) {
  return (
    <div className="empty-state">
      <span className="empty-leaf" aria-hidden="true">✦</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
