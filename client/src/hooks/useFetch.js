import { useCallback, useEffect, useRef, useState } from 'react';

/** Runs a service call whenever deps change and ignores out-of-date responses. */
export function useFetch(request, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const id = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await request();
      if (id === latest.current) setState({ data: res.data, meta: res.meta, loading: false, error: null });
    } catch (err) {
      if (id === latest.current) setState({ data: null, meta: null, loading: false, error: err.message });
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
