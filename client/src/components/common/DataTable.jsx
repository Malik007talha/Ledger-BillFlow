import Loader from './Loader';

/** columns: [header, (row) => cell]. Scrolls sideways on small screens. */
export default function DataTable({ columns, rows, loading, error, onRetry, empty = 'Nothing here yet.' }) {
  if (error || (loading && !rows)) return <Loader error={error} onRetry={onRetry} />;
  if (!rows?.length) return <p className="card muted p-8 text-center">{empty}</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <tr>{columns.map(([h]) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              {columns.map(([h, cell]) => <td key={h} className="px-4 py-3">{cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
