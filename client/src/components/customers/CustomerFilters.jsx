import SearchBar from '../common/SearchBar';
import Select from '../common/Select';

export default function CustomerFilters({ list }) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search name, email, company" />
      <div className="w-40">
        <Select aria-label="Status" value={list.status} onChange={(e) => list.setStatus(e.target.value)} options={[['', 'Current'], ['archived', 'Archived']]} />
      </div>
    </div>
  );
}
