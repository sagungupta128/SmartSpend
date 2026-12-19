import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi.js';
import {
  clearStoredToken,
  getStoredToken,
  saveToken,
  setUnauthorizedHandler,
} from '../api/axiosInstance.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    sessionStorage.removeItem('smartspend_dismissed_alerts');
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    let cancelled = false;
    const restoreSession = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const profile = await authApi.me();
        if (!cancelled) setUser(profile);
      } catch {
        clearStoredToken();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [logout]);

  const login = async ({ email, password, rememberMe = true }) => {
    const res = await authApi.login({ email, password });
    saveToken(res.token, rememberMe);
    setUser(res.user);
    return res.user;
  };

  const register = async ({ fullName, email, password }) => {
    const res = await authApi.register({ fullName, email, password });
    if (res.token) {
      saveToken(res.token, true);
      setUser(res.user);
    }
    return res;
  };

  const updateUser = (updated) => setUser(updated);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
