import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminLogin, getAdminToken, clearAdminToken, type LoginResult } from '../lib/admin-api';

interface AdminAuthContextValue {
  authenticated: boolean;
  checked: boolean;
  /** The password is checked on the server; nothing in the browser decides it. */
  login: (password: string) => Promise<LoginResult>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setAuthenticated(getAdminToken() !== null);
    setChecked(true);
  }, []);

  const login = useCallback(async (password: string) => {
    const result = await adminLogin(password);
    if (result.ok) setAuthenticated(true);
    return result;
  }, []);

  const logout = useCallback(() => {
    clearAdminToken();
    setAuthenticated(false);
  }, []);

  const value: AdminAuthContextValue = { authenticated, checked, login, logout };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
