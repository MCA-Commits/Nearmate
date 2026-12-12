import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminApi } from '../services/adminApi.js';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nearmate_admin_user') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('nearmate_admin_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('nearmate_admin_token');
    localStorage.removeItem('nearmate_admin_user');
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await adminApi.login({ email, password });
    localStorage.setItem('nearmate_admin_token', data.token);
    localStorage.setItem('nearmate_admin_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('nearmate_admin_token');
    if (!token) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    adminApi
      .me()
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
          localStorage.setItem('nearmate_admin_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [logout]);

  const value = useMemo(
    () => ({ user, loading, login, logout, isAuthenticated: Boolean(user) }),
    [user, loading, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return context;
}
