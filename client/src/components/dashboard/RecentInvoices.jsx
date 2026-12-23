import InvoiceTable from '../invoices/InvoiceTable';

export default function RecentInvoices({ rows }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-2 text-sm font-semibold">Recent invoices</h2>
      <InvoiceTable rows={rows} showCustomer />
    </section>
  );
}
