import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscriptionService } from '../../services/subscription.service';
import { usePagination } from '../../hooks/usePagination';
import { useAction } from '../../hooks/useAction';
import { SUBSCRIPTION_STATUSES } from '../../constants';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SubscriptionTable from '../../components/subscriptions/SubscriptionTable';
import SubscriptionForm from '../../components/subscriptions/SubscriptionForm';

export default function Subscriptions() {
  const list = usePagination(subscriptionService.list);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { run } = useAction();
  return (
    <>
      <PageHeader title="Subscriptions"><Button onClick={() => setOpen(true)}>New subscription</Button></PageHeader>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search by customer" />
        <div className="w-40"><Select aria-label="Status" placeholder="All statuses" options={SUBSCRIPTION_STATUSES} value={list.status} onChange={(e) => list.setStatus(e.target.value)} /></div>
      </div>
      <SubscriptionTable rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      {open && (
        <Modal title="New subscription" onClose={() => setOpen(false)}>
          <SubscriptionForm onSubmit={(v) => run(() => subscriptionService.create(v), 'Subscription created', (r) => navigate(`/app/subscriptions/${r.data._id}`))} />
        </Modal>
      )}
    </>
  );
}
