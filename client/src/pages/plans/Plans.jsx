import { useState } from 'react';
import { Link } from 'react-router-dom';
import { planService } from '../../services/plan.service';
import { usePagination } from '../../hooks/usePagination';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import PlanCard from '../../components/plans/PlanCard';
import PlanTable from '../../components/plans/PlanTable';

export default function Plans() {
  const list = usePagination(planService.list);
  const [view, setView] = useState('cards');
  const [target, setTarget] = useState(null);
  const { busy, run } = useAction();
  const archive = () => run(() => planService.remove(target._id), 'Plan archived', async () => { setTarget(null); await list.reload(); });
  return (
    <>
      <PageHeader title="Subscription plans">
        <Button variant="secondary" onClick={() => setView(view === 'cards' ? 'table' : 'cards')}>{view === 'cards' ? 'Table view' : 'Card view'}</Button>
        <Link to="/app/plans/new" className="btn-primary rounded-md px-3.5 py-2 text-sm font-medium text-white">Create plan</Link>
      </PageHeader>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search plans" />
        <div className="w-40"><Select aria-label="Status" placeholder="All statuses" options={['active', 'inactive']} value={list.status} onChange={(e) => list.setStatus(e.target.value)} /></div>
      </div>
      {view === 'table' || !list.data?.length ? (
        <PlanTable rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} empty="No plans found. Create one to start billing." />
      ) : list.loading ? <Loader /> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.data.map((p) => <PlanCard key={p._id} plan={p} onArchive={setTarget} />)}</div>
      )}
      <Pagination meta={list.meta} onPage={list.setPage} />
      {target && <ConfirmDialog title={`Archive ${target.name}?`} message="Archived plans cannot take new subscribers." confirmLabel="Archive" busy={busy} onConfirm={archive} onClose={() => setTarget(null)} />}
    </>
  );
}
