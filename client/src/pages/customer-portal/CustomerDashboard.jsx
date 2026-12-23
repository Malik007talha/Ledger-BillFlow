import { portalService } from '../../services/customer.service';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/dashboard/StatCard';
import InvoiceTable from '../../components/invoices/InvoiceTable';

export default function CustomerDashboard() {
  const { data, error, reload } = useFetch(() => portalService.dashboard());
  if (!data) return <Loader error={error} onRetry={reload} />;
  const due = data.openInvoices.reduce((sums, i) => ({ ...sums, [i.currency]: (sums[i.currency] || 0) + i.total }), {});
  return (
    <>
      <PageHeader title="Your billing" />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Current subscriptions" value={data.subscriptions.length} />
        <StatCard label="Unpaid invoices" value={data.openInvoices.length} />
        <StatCard label="Amount due" value={Object.entries(due).map(([c, v]) => money(v, c)).join(' + ') || 'Nothing due'} />
      </div>
      {data.openInvoices.length > 0 && (<><h2 className="mb-2 text-sm font-semibold">To pay</h2><InvoiceTable base="/portal/invoices" rows={data.openInvoices} /></>)}
      <h2 className="mb-2 mt-5 text-sm font-semibold">Recent invoices</h2>
      <InvoiceTable base="/portal/invoices" rows={data.recentInvoices} />
    </>
  );
}
