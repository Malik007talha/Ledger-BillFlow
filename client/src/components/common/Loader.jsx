export default function Loader({ error, onRetry }) {
  if (error) {
    return (
      <div role="alert" className="card p-6 text-center text-sm">
        <p className="mb-2 text-red-600 dark:text-red-400">{error}</p>
        {onRetry && <button type="button" className="link" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return <p className="muted p-6 text-center">Loading…</p>;
}
