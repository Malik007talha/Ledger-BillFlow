import StatusBadge from '../common/StatusBadge';
import { money, date } from '../../utils/format';

export default function InvoicePreview({ invoice, from, to }) {
  const c = invoice.currency;
  const totals = [['Subtotal', invoice.subtotal], ['Discount', -invoice.discount], ['Tax', invoice.tax]].filter(([, v]) => v);
  return (
    <div className="card p-5 sm:p-8">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{invoice.number}</h2>
          <StatusBadge status={invoice.status} />
          <p className="muted mt-2">Issued {date(invoice.issueDate)} · Due {date(invoice.dueDate)}</p>
        </div>
        <div className="text-sm">
          {from && <p><span className="muted">From </span>{from}</p>}
          {to && <p><span className="muted">Billed to </span>{to}</p>}
        </div>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead className="muted border-b border-slate-200 dark:border-slate-800">
            <tr><th className="py-2 text-left">Description</th><th className="px-3 text-right">Qty</th><th className="px-3 text-right">Unit price</th><th className="text-right">Amount</th></tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((i, n) => (
              <tr key={n} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2">{i.description}</td><td className="px-3 text-right">{i.quantity}</td>
                <td className="px-3 text-right">{money(i.unitAmount, c)}</td><td className="text-right">{money(i.amount, c)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ml-auto mt-4 w-full max-w-xs space-y-1 text-sm">
        {totals.map(([label, v]) => <div key={label} className="flex justify-between"><dt className="muted">{label}</dt><dd>{money(v, c)}</dd></div>)}
        <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold dark:border-slate-800"><dt>Total</dt><dd>{money(invoice.total, c)}</dd></div>
      </dl>
    </div>
  );
}
