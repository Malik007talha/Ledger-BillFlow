import PaymentTable from '../payments/PaymentTable';

export default function RecentTransactions({ rows }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-2 text-sm font-semibold">Recent transactions</h2>
      <PaymentTable rows={rows} showCustomer base="/app/payments" />
    </section>
  );
}
