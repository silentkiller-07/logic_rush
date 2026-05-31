"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/components/Toast";

export interface User {
  userId: string;
  name: string;
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (name: string, password: string) => Promise<boolean>;
  register: (name: string, password: string, avatar: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateAvatar: (avatarId: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  const refreshUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Error fetching user session:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (name: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);
      const res = await fetch("/api/api/auth/login" /* fallback check or standard API URL */, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      // Wait, let's call the right route '/api/auth/login'
      const actualRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      const data = await actualRes.json();

      if (!actualRes.ok) {
        showToast(data.error || "Login failed");
        return false;
      }

      setUser(data.user);
      showToast("Welcome back, " + data.user.name + "!", "success");
      return true;
    } catch (err: any) {
      showToast("Network error. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, password: string, avatar: string): Promise<boolean> => {
    try {
      setLoading(true);
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password, avatar }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Registration failed");
        return false;
      }

      setUser(data.user);
      showToast("Account created! Welcome to Code Quest, " + data.user.name + "!", "success");
      return true;
    } catch (err: any) {
      showToast("Network error. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      showToast("Logged out successfully.", "info");
    } catch (err) {
      console.error("Logout error:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const updateAvatar = async (avatarId: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/update-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: avatarId }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Failed to update avatar");
        return false;
      }

      setUser(data.user);
      showToast("Profile avatar updated successfully!", "success");
      return true;
    } catch (err) {
      showToast("Network error. Please try again.");
      return false;
    }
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
