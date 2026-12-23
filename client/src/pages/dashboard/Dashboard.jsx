import { AlertTriangle, CheckCircle2, Clock, Repeat, TrendingDown, TrendingUp, Users, Wallet, XCircle } from 'lucide-react';
import { dashboardService } from '../../services/dashboard.service';
import { analyticsService } from '../../services/analytics.service';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/dashboard/StatCard';
import RevenueChart from '../../components/dashboard/RevenueChart';
import SubscriptionChart from '../../components/dashboard/SubscriptionChart';
import RecentInvoices from '../../components/dashboard/RecentInvoices';
import RecentTransactions from '../../components/dashboard/RecentTransactions';

export default function Dashboard() {
  const overview = useFetch(() => dashboardService.overview());
  const analytics = useFetch(() => analyticsService.revenue(12));
  if (!overview.data) return <Loader error={overview.error} onRetry={overview.reload} />;
  const { stats: s, recentInvoices, recentTransactions } = overview.data;
  const m = (v) => money(v, s.currency);
  return (
    <>
      <PageHeader title="Overview" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Monthly recurring revenue" value={m(s.mrr)} icon={TrendingUp} />
        <StatCard label="Total revenue" value={m(s.totalRevenue)} icon={Wallet} />
        <StatCard label="Active subscriptions" value={s.activeSubscriptions} hint="Includes trials" icon={Repeat} />
        <StatCard label="Customers" value={s.totalCustomers} icon={Users} />
        <StatCard label="Churn rate" value={`${s.churnRate}%`} hint="Last 30 days" icon={TrendingDown} />
        <StatCard label="Pending payments" value={m(s.pendingAmount)} hint={`${s.pendingCount} invoices`} icon={Clock} />
        <StatCard label="Overdue" value={m(s.overdueAmount)} hint={`${s.overdueCount} invoices`} icon={AlertTriangle} />
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Successful" value={s.successfulPayments} icon={CheckCircle2} />
          <StatCard label="Failed" value={s.failedPayments} icon={XCircle} />
        </div>
      </div>
      {analytics.data && (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <RevenueChart series={analytics.data.series} currency={s.currency} />
          <SubscriptionChart series={analytics.data.series} title="Subscription movement"
            bars={[['newSubscriptions', 'Started', '#2563eb'], ['endedSubscriptions', 'Ended', '#f59e0b']]} />
        </div>
      )}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <RecentInvoices rows={recentInvoices} />
        <RecentTransactions rows={recentTransactions} />
      </div>
    </>
  );
}
