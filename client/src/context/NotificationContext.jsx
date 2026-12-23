import { createContext, useCallback, useState } from 'react';

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
    setItems((list) => [...list, { id, message, type }]);
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), 5000);
  }, []);

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-4 z-50 space-y-2 sm:left-auto sm:w-96">
        {items.map((i) => (
          <div key={i.id} className={`card border-l-4 p-3 text-sm ${i.type === 'error' ? 'border-l-red-600' : 'border-l-emerald-600'}`}>
            {i.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
