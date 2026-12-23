import { useNavigate } from 'react-router-dom';
import { planService } from '../../services/plan.service';
import { settingsService } from '../../services/settings.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import PlanForm from '../../components/plans/PlanForm';

export default function CreatePlan() {
  const business = useFetch(() => settingsService.business());
  const navigate = useNavigate();
  const { run } = useAction();
  if (!business.data) return <Loader error={business.error} />;
  return (
    <>
      <PageHeader title="Create plan" />
      <PlanForm currency={business.data.currency} onSubmit={(v) => run(() => planService.create(v), 'Plan created', () => navigate('/app/plans'))} />
    </>
  );
}
