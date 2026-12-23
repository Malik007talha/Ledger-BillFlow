import { useState } from 'react';
import { analyticsService } from '../../services/analytics.service';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import Select from '../../components/common/Select';
import StatCard from '../../components/dashboard/StatCard';
import RevenueChart from '../../components/dashboard/RevenueChart';
import SubscriptionChart from '../../components/dashboard/SubscriptionChart';

export default function RevenueAnalytics() {
  const [months, setMonths] = useState('12');
  const { data, error, reload } = useFetch(() => analyticsService.revenue(months), [months]);
  return (
    <>
      <PageHeader title="Revenue analytics">
        <Select aria-label="Period" value={months} onChange={(e) => setMonths(e.target.value)}
          options={[['6', 'Last 6 months'], ['12', 'Last 12 months'], ['24', 'Last 24 months']]} />
      </PageHeader>
      {!data ? <Loader error={error} onRetry={reload} /> : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="MRR" value={money(data.stats.mrr, data.stats.currency)} />
            <StatCard label="Annual run rate" value={money(data.stats.mrr * 12, data.stats.currency)} />
            <StatCard label="Churn (30 days)" value={`${data.stats.churnRate}%`} />
          </div>
          <RevenueChart series={data.series} currency={data.stats.currency} />
          <SubscriptionChart series={data.series} title="Customer growth" bars={[['newCustomers', 'New customers', '#2563eb']]} />
          <SubscriptionChart series={data.series} title="Subscription performance"
            bars={[['newSubscriptions', 'Started', '#059669'], ['endedSubscriptions', 'Ended', '#f59e0b']]} />
        </div>
      )}
    </>
  );
}
