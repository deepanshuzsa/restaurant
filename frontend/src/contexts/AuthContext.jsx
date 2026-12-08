import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('erp_token')));

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('erp_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [meRes, settingsRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/settings'),
      ]);
      setUser(meRes.data.user);
      localStorage.setItem('erp_user', JSON.stringify(meRes.data.user));
      setSettings(settingsRes.data.settings);
    } catch {
      localStorage.removeItem('erp_token');
      localStorage.removeItem('erp_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('erp_token', data.token);
    localStorage.setItem('erp_user', JSON.stringify(data.user));
    setUser(data.user);
    try {
      const sRes = await api.get('/settings');
      setSettings(sRes.data.settings);
    } catch {
      // non-fatal
    }
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    setUser(null);
  };

  const hasPermission = (perm) => {
    if (!user) return false;
    if (user.primary_role?.slug === 'super_admin') return true;
    return user.permissions?.includes(perm) ?? false;
  };

  const roleSlug = user?.primary_role?.slug ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        settings,
        setSettings,
        loading,
        login,
        logout,
        refreshMe,
        hasPermission,
        roleSlug,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
