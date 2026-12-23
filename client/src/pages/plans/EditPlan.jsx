import { useNavigate, useParams } from 'react-router-dom';
import { planService } from '../../services/plan.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import PlanForm from '../../components/plans/PlanForm';

export default function EditPlan() {
  const { id } = useParams();
  const { data, error } = useFetch(() => planService.get(id), [id]);
  const navigate = useNavigate();
  const { run } = useAction();
  if (!data) return <Loader error={error} />;
  return (
    <>
      <PageHeader title={`Edit ${data.plan.name}`} />
      <PlanForm plan={data.plan} currency={data.plan.currency} onSubmit={(v) => run(() => planService.update(id, v), 'Plan saved', () => navigate('/app/plans'))} />
      <h2 className="mb-2 mt-6 text-sm font-semibold">Customers on this plan</h2>
      <DataTable rows={data.subscriptions} empty="No subscribers yet." columns={[
        ['Customer', (s) => s.customerId?.name],
        ['Email', (s) => s.customerId?.email],
        ['Status', (s) => <StatusBadge status={s.status} />],
      ]} />
    </>
  );
}
