"use client";

import React, { createContext, useContext, useEffect } from "react";
import { useToast } from "@/components/Toast";
import { useGameStore, User } from "@/store/useGameStore";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (name: string, password: string) => Promise<boolean>;
  register: (name: string, password: string, avatar: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateAvatar: (avatarId: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  
  // Read state and bind actions directly from Zustand Store
  const user = useGameStore((state) => state.user);
  const loading = useGameStore((state) => state.loading);
  const fetchMe = useGameStore((state) => state.fetchMe);
  const storeLogin = useGameStore((state) => state.login);
  const storeRegister = useGameStore((state) => state.register);
  const storeLogout = useGameStore((state) => state.logout);
  const storeUpdateAvatar = useGameStore((state) => state.updateAvatar);
  const storeChangePassword = useGameStore((state) => state.changePassword);

  const refreshUser = async () => {
    await fetchMe();
  };

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (name: string, password: string): Promise<boolean> => {
    return storeLogin(name, password, showToast);
  };

  const register = async (name: string, password: string, avatar: string): Promise<boolean> => {
    return storeRegister(name, password, avatar, showToast);
  };

  const logout = async () => {
    await storeLogout(showToast);
  };

  const updateAvatar = async (avatarId: string): Promise<boolean> => {
    return storeUpdateAvatar(avatarId, showToast);
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    return storeChangePassword(currentPassword, newPassword, showToast);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateAvatar,
        changePassword,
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
