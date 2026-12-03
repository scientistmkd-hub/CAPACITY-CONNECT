import React, { createContext, useContext, useState } from 'react';
import type { User, UserRole } from '../types';
import { getSavedSessionUserId, setSavedSessionUserId } from '../services/storageService';
import { useAppData } from './AppDataContext';
import { isFirebaseConfigured } from '../config/firebase';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  institution: string;
  department: string;
  qualification: string;
  role: 'trainee' | 'trainer';
}

interface AuthContextValue {
  currentUser: User | null;
  isAuthenticated: boolean;
  isFirebaseMode: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User };
  register: (payload: RegisterPayload) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  resetPasswordByEmail: (email: string, newPassword: string) => { ok: boolean; error?: string };
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dataset, addUserWithRole, updateUser } = useAppData();
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => getSavedSessionUserId());

  const currentUser = sessionUserId
    ? dataset.users.find((u) => u.id === sessionUserId) ?? null
    : null;

  const login = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = dataset.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, error: 'No account found with this email address.' };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again or reset your password.' };
    }
    if (user.status === 'inactive') {
      return { ok: false, error: 'This account has been deactivated by an administrator.' };
    }
    if (user.status === 'rejected') {
      return { ok: false, error: 'Your trainer application was not approved. Contact support for details.' };
    }
    if (user.status === 'pending') {
      return {
        ok: false,
        error: 'Your trainer account is pending administrator approval. Please try again after it has been approved.',
      };
    }

    setSessionUserId(user.id);
    setSavedSessionUserId(user.id);
    return { ok: true, user };
  };

  const register = (payload: RegisterPayload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    const exists = dataset.users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    // Security safeguard: Public registration only permits trainee or trainer roles (never admin)
    const safeRole: 'trainee' | 'trainer' =
      payload.role === 'trainer' ? 'trainer' : 'trainee';

    const newUser = addUserWithRole({
      ...payload,
      email: cleanEmail,
      role: safeRole,
    });

    if (newUser.status === 'active') {
      setSessionUserId(newUser.id);
      setSavedSessionUserId(newUser.id);
    }

    return { ok: true, user: newUser };
  };

  const logout = () => {
    setSessionUserId(null);
    setSavedSessionUserId(null);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    // Prevent client-side privilege escalation via role/status override
    const { role: _ignoredRole, status: _ignoredStatus, id: _ignoredId, ...safeUpdates } = updates;
    updateUser(currentUser.id, safeUpdates);
  };

  const resetPasswordByEmail = (email: string, newPassword: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = dataset.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, error: 'No registered user found with that email address.' };
    }
    updateUser(user.id, { password: newPassword });
    return { ok: true };
  };

  const hasRole = (roles: UserRole[]) => {
    return Boolean(currentUser && roles.includes(currentUser.role));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isFirebaseMode: isFirebaseConfigured,
        login,
        register,
        logout,
        updateProfile,
        resetPasswordByEmail,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
