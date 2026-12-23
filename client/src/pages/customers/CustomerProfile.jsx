import { useParams } from 'react-router-dom';
import { customerService } from '../../services/customer.service';
import { useFetch } from '../../hooks/useFetch';
import Loader from '../../components/common/Loader';
import CustomerDetails from '../../components/customers/CustomerDetails';

export default function CustomerProfile() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => customerService.get(id), [id]);
  if (!data) return <Loader error={error} onRetry={reload} />;
  return <CustomerDetails profile={data} reload={reload} />;
}
