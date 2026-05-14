import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const fetchMe = useCallback(async () => {
    try {
      const { user } = await api.auth.me();
      setUser(user);
      setIsAuthenticated(true);
    } catch {
      setUser(null);
      setIsAuthenticated(false);
      api.clearTokens();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = api.getToken();
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  const login = async (credentials) => {
    const result = await api.auth.login(credentials);
    if (result.accessToken) {
      api.setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      setIsAuthenticated(true);
    }
    return result;
  };

  const register = async (data) => {
    return api.auth.register(data);
  };

  const verifyEmail = async (data) => {
    const result = await api.auth.verifyEmail(data);
    if (result.accessToken) {
      api.setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      setIsAuthenticated(true);
    }
    return result;
  };

  const verifyLoginOtp = async (data) => {
    const result = await api.auth.verifyLoginOtp(data);
    if (result.accessToken) {
      api.setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      setIsAuthenticated(true);
    }
    return result;
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('nexus_refresh_token');
      await api.auth.logout(refreshToken);
    } catch {}
    api.clearTokens();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthenticated,
      login, register, verifyEmail, verifyLoginOtp, logout, updateUser, fetchMe,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
