import { useState } from 'react';
import { dunningService } from '../../services/dunning.service';
import { usePagination } from '../../hooks/usePagination';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import InvoiceTable from '../../components/invoices/InvoiceTable';
import ReminderTable from '../../components/dunning/ReminderTable';
import RetryHistory from '../../components/dunning/RetryHistory';
import { date } from '../../utils/format';

const emailColumns = [
  ['Date', (n) => date(n.createdAt)], ['To', (n) => n.to], ['Subject', (n) => n.subject],
  ['Status', (n) => <StatusBadge status={n.status} />], ['Problem', (n) => n.error || '—'],
];
const tabs = {
  queue: ['In collection', dunningService.queue, (p) => <InvoiceTable showCustomer {...p} />],
  reminders: ['Reminders', dunningService.reminders, (p) => <ReminderTable {...p} />],
  attempts: ['Card attempts', dunningService.attempts, (p) => <RetryHistory {...p} />],
  emails: ['Email log', dunningService.notifications, (p) => <DataTable columns={emailColumns} {...p} />],
};

function Tab({ name }) {
  const [, request, render] = tabs[name];
  const list = usePagination(request);
  return (
    <>
      {render({ rows: list.data, loading: list.loading, error: list.error, onRetry: list.reload })}
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}

export default function DunningManagement() {
  const [tab, setTab] = useState('queue');
  return (
    <>
      <PageHeader title="Dunning" subtitle="Unpaid invoices, reminders and retries. Rules are under Business settings." />
      <div className="mb-3 flex flex-wrap gap-2">
        {Object.entries(tabs).map(([key, [label]]) => <Button key={key} variant={tab === key ? 'primary' : 'secondary'} onClick={() => setTab(key)}>{label}</Button>)}
      </div>
      <Tab key={tab} name={tab} />
    </>
  );
}
