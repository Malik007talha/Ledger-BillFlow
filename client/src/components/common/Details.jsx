/** Label and value pairs in a responsive grid. */
export default function Details({ items }) {
  return (
    <dl className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.filter(Boolean).map(([label, value]) => (
        <div key={label}>
          <dt className="muted">{label}</dt>
          <dd className="mt-0.5 break-words text-sm font-medium">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
