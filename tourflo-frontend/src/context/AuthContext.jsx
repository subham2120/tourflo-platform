import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tourflo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tourflo_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const verifyStoredUser = async () => {
      const token = localStorage.getItem('tourflo_user_token');
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const res = await apiClient.get('/auth/me');
        setUser(res.data);
        localStorage.setItem('tourflo_user', JSON.stringify(res.data));
      } catch {
        localStorage.removeItem('tourflo_user_token');
        localStorage.removeItem('tourflo_user');
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    verifyStoredUser();
  }, []);

  const loginCustomer = async (email, password) => {
    const res = await apiClient.post('/auth/login', { email, password });
    localStorage.setItem('tourflo_user_token', res.data.token);
    localStorage.setItem('tourflo_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const registerCustomer = async (payload) => {
    const res = await apiClient.post('/auth/register', payload);
    localStorage.setItem('tourflo_user_token', res.data.token);
    localStorage.setItem('tourflo_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logoutCustomer = () => {
    localStorage.removeItem('tourflo_user_token');
    localStorage.removeItem('tourflo_user');
    setUser(null);
  };

  const loginAdmin = async (email, password) => {
    const res = await apiClient.post('/admin/login', { email, password });
    localStorage.setItem('tourflo_admin_token', res.data.token);
    localStorage.setItem('tourflo_admin_user', JSON.stringify(res.data.user));
    setAdminUser(res.data.user);
    return res.data.user;
  };

  const logoutAdmin = () => {
    localStorage.removeItem('tourflo_admin_token');
    localStorage.removeItem('tourflo_admin_user');
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser,
        authLoading,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  return ctx ?? {
    user: null,
    adminUser: null,
    authLoading: false,
    loginCustomer: async () => null,
    registerCustomer: async () => null,
    logoutCustomer: () => {},
    loginAdmin: async () => null,
    logoutAdmin: () => {},
  };
};