'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './api';
import { User, AgentProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  agentProfile: AgentProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ user: User; agentProfile?: AgentProfile | null }>;
  loginWithGoogle: (idToken: string) => Promise<{ user: User; agentProfile?: AgentProfile | null }>;
  sendWhatsAppOtp: (phone: string) => Promise<{ exists: boolean; phone: string; devOtp?: string }>;
  verifyWhatsAppOtp: (params: {
    phone: string;
    otp: string;
    name?: string;
  }) => Promise<{ user: User; agentProfile?: AgentProfile | null }>;
  registerUser: (data: { name: string; email: string; password: string; phone?: string }) => Promise<{ user: User }>;
  registerAgent: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    agencyName?: string;
    licenseNo?: string;
    idProofUrl?: string;
    address?: string;
    bio?: string;
  }) => Promise<{ user: User; agentProfile?: AgentProfile | null }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/api/v1/auth/me');
      if (res.data?.data) {
        setUser(res.data.data.user);
        setAgentProfile(res.data.data.agentProfile || null);
      }
    } catch {
      setUser(null);
      setAgentProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/api/v1/auth/login', { email, password });
    if (res.data?.data) {
      if (res.data.data.token && typeof window !== 'undefined') {
        localStorage.setItem('auth_token', res.data.data.token);
      }
      setUser(res.data.data.user);
      setAgentProfile(res.data.data.agentProfile || null);
    }
    return res.data.data;
  };

  const loginWithGoogle = async (idToken: string) => {
    const res = await api.post('/api/v1/auth/google', { idToken });
    if (res.data?.data) {
      if (res.data.data.token && typeof window !== 'undefined') {
        localStorage.setItem('auth_token', res.data.data.token);
      }
      setUser(res.data.data.user);
      setAgentProfile(res.data.data.agentProfile || null);
    }
    return res.data.data;
  };

  const sendWhatsAppOtp = async (phone: string) => {
    const res = await api.post('/api/v1/auth/whatsapp/send-otp', { phone });
    return res.data.data;
  };

  const verifyWhatsAppOtp = async (params: { phone: string; otp: string; name?: string }) => {
    const res = await api.post('/api/v1/auth/whatsapp/verify-otp', params);
    if (res.data?.data) {
      if (res.data.data.token && typeof window !== 'undefined') {
        localStorage.setItem('auth_token', res.data.data.token);
      }
      setUser(res.data.data.user);
      setAgentProfile(res.data.data.agentProfile || null);
    }
    return res.data.data;
  };

  const registerUser = async (data: { name: string; email: string; password: string; phone?: string }) => {
    const res = await api.post('/api/v1/auth/register', data);
    if (res.data?.data) {
      if (res.data.data.token && typeof window !== 'undefined') {
        localStorage.setItem('auth_token', res.data.data.token);
      }
      setUser(res.data.data.user);
    }
    return res.data.data;
  };

  const registerAgent = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    agencyName?: string;
    licenseNo?: string;
    idProofUrl?: string;
    address?: string;
    bio?: string;
  }) => {
    const res = await api.post('/api/v1/auth/register-agent', data);
    if (res.data?.data) {
      if (res.data.data.token && typeof window !== 'undefined') {
        localStorage.setItem('auth_token', res.data.data.token);
      }
      setUser(res.data.data.user);
      setAgentProfile(res.data.data.agentProfile || null);
    }
    return res.data.data;
  };

  const logout = async () => {
    try {
      await api.post('/api/v1/auth/logout');
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
      }
      setUser(null);
      setAgentProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        agentProfile,
        loading,
        login,
        loginWithGoogle,
        sendWhatsAppOtp,
        verifyWhatsAppOtp,
        registerUser,
        registerAgent,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
