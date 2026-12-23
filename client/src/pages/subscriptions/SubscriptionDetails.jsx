import { useParams } from 'react-router-dom';
import { subscriptionService } from '../../services/subscription.service';
import { useFetch } from '../../hooks/useFetch';
import Loader from '../../components/common/Loader';
import Details from '../../components/subscriptions/SubscriptionDetails';

export default function SubscriptionDetails() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => subscriptionService.get(id), [id]);
  if (!data) return <Loader error={error} onRetry={reload} />;
  return <Details {...data} reload={reload} />;
}
