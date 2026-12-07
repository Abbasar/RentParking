import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState(() => {
    return localStorage.getItem('parkshare_mode') || 'renter';
  });

  const switchMode = useCallback((mode) => {
    const next = mode === 'host' ? 'host' : 'renter';
    setActiveMode(next);
    localStorage.setItem('parkshare_mode', next);
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('parkshare_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      if (!localStorage.getItem('parkshare_mode') && data.user.role === 'host') {
        setActiveMode('host');
      }
    } catch {
      localStorage.removeItem('parkshare_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('parkshare_token', data.token);
    setUser(data.user);
    if (data.user.role === 'host') {
      switchMode('host');
    } else if (data.user.role === 'renter') {
      switchMode('renter');
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('parkshare_token', data.token);
    setUser(data.user);
    switchMode(data.user.role === 'host' ? 'host' : 'renter');
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('parkshare_token');
    localStorage.removeItem('parkshare_mode');
    setUser(null);
    setActiveMode('renter');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        activeMode,
        switchMode,
        login,
        register,
        updateProfile,
        refreshUser: loadUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
