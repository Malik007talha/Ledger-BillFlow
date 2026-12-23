import { forwardRef, useState } from 'react';
import { customerService } from '../../services/customer.service';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import Select from '../common/Select';
import SearchBar from '../common/SearchBar';

export default forwardRef(function CustomerPicker(props, ref) {
  const [search, setSearch] = useState('');
  const term = useDebounce(search);
  const { data } = useFetch(() => customerService.list({ search: term || undefined, limit: 100 }), [term]);
  return (
    <div className="space-y-2">
      <SearchBar value={search} onChange={setSearch} placeholder="Find a customer" />
      <Select ref={ref} label="Customer" placeholder="Choose a customer"
        options={(data || []).map((c) => [c._id, `${c.name} (${c.email})`])} {...props} />
    </div>
  );
});
