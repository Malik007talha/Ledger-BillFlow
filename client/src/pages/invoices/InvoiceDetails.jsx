import { useParams } from 'react-router-dom';
import { invoiceService } from '../../services/invoice.service';
import { useFetch } from '../../hooks/useFetch';
import Loader from '../../components/common/Loader';
import Details from '../../components/invoices/InvoiceDetails';

export default function InvoiceDetails() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => invoiceService.get(id), [id]);
  if (!data) return <Loader error={error} onRetry={reload} />;
  return <Details {...data} reload={reload} />;
}
