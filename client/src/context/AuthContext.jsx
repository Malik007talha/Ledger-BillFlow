import { createContext, useEffect, useState } from 'react';
import { authService } from '../services/auth.service';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.me().then((r) => setUser(r.data)).catch(() => setUser(null)).finally(() => setLoading(false));
    const expire = () => setUser(null);
    window.addEventListener('session-expired', expire);
    return () => window.removeEventListener('session-expired', expire);
  }, []);

  const signIn = async (action, values) => {
    const { data } = await action(values);
    setUser(data);
    return data;
  };
  const value = {
    user,
    loading,
    setUser,
    login: (v) => signIn(authService.login, v),
    register: (v) => signIn(authService.register, v),
    logout: async () => { try { await authService.logout(); } finally { setUser(null); } },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
