import { Link } from 'react-router-dom';
import { customerService } from '../../services/customer.service';
import { usePagination } from '../../hooks/usePagination';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import CustomerFilters from '../../components/customers/CustomerFilters';
import CustomerTable from '../../components/customers/CustomerTable';

export default function Customers() {
  const list = usePagination(customerService.list);
  return (
    <>
      <PageHeader title="Customers">
        <Link to="/app/customers/new" className="btn-primary rounded-md px-3.5 py-2 text-sm font-medium text-white">Add customer</Link>
      </PageHeader>
      <CustomerFilters list={list} />
      <CustomerTable rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} empty="No customers found." />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}
