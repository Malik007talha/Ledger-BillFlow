import { useState } from 'react';
import { useDebounce } from './useDebounce';
import { useFetch } from './useFetch';

/** Search, status filter and paging state for list pages. */
export function usePagination(list, extraDeps = []) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const term = useDebounce(search);
  const result = useFetch(
    () => list({ page, search: term || undefined, status: status || undefined }),
    [page, term, status, ...extraDeps],
  );
  return {
    ...result,
    page,
    setPage,
    search,
    setSearch: (v) => { setSearch(v); setPage(1); },
    status,
    setStatus: (v) => { setStatus(v); setPage(1); },
  };
}
