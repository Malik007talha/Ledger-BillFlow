import { useState } from 'react';
import { useNotify } from './useNotify';

/** Wraps a button action with a busy flag and success or error messages. */
export function useAction() {
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
  const run = async (action, message, after) => {
    setBusy(true);
    try {
      const res = await action();
      if (message) notify(message === true ? res.message : message);
      await after?.(res);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
