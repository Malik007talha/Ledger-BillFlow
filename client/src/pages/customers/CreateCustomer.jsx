import { useNavigate } from 'react-router-dom';
import { customerService } from '../../services/customer.service';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import CustomerForm from '../../components/customers/CustomerForm';

export default function CreateCustomer() {
  const navigate = useNavigate();
  const { run } = useAction();
  return (
    <>
      <PageHeader title="Add customer" />
      <div className="card max-w-2xl p-5">
        <CustomerForm onSubmit={(v) => run(() => customerService.create(v), 'Customer added', (r) => navigate(`/app/customers/${r.data._id}`))} />
      </div>
    </>
  );
}
