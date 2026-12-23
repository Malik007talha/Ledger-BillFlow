import { useState } from 'react';

export default function Dropdown({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-md p-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
        {label}
      </button>
      {open && <div className="card absolute right-0 z-30 mt-1 w-48 p-1">{children}</div>}
    </div>
  );
}
