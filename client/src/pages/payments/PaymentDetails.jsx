import { useParams } from 'react-router-dom';
import { paymentService } from '../../services/payment.service';
import { useFetch } from '../../hooks/useFetch';
import Loader from '../../components/common/Loader';
import Details from '../../components/payments/PaymentDetails';

export default function PaymentDetails() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => paymentService.get(id), [id]);
  if (!data) return <Loader error={error} onRetry={reload} />;
  return <Details {...data} />;
}
