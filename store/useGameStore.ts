import { create } from "zustand";

export interface User {
  userId: string;
  name: string;
  avatar: string;
}

export interface Progress {
  currentLevel: number;
  unlockedLevels: number[];
  completedLevels: number[];
}

interface GameStoreState {
  // Auth State
  user: User | null;
  loading: boolean;

  // Progress State
  progress: Progress;
  progressLoading: boolean;

  // Auth Actions
  fetchMe: () => Promise<void>;
  login: (
    name: string,
    password: string,
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
    reactivate?: boolean,
    permanentDelete?: boolean,
  ) => Promise<{
    success: boolean;
    isDeactivated?: boolean;
    permanentlyDeleted?: boolean;
    deactivatedAt?: string;
    permanentDeleteAt?: string;
  }>;
  register: (
    name: string,
    password: string,
    avatar: string,
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
  ) => Promise<boolean>;
  logout: (
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
  ) => Promise<void>;
  updateAvatar: (
    avatarId: string,
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
  ) => Promise<boolean>;
  changePassword: (
    newPassword: string,
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
  ) => Promise<boolean>;
  deleteAccount: (
    pin: string,
    permanent: boolean,
    showToast: (msg: string, type?: "success" | "error" | "info") => void,
  ) => Promise<boolean>;

  // Progress Actions
  fetchProgress: () => Promise<void>;
  completeLevel: (levelId: number) => Promise<void>;
}

export const useGameStore = create<GameStoreState>((set) => ({
  // Initial States
  user: null,
  loading: true,

  progress: {
    currentLevel: 1,
    unlockedLevels: [1],
    completedLevels: [],
  },
  progressLoading: true,

  // Auth Actions
  fetchMe: async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        set({ user: data.user });
      } else {
        set({ user: null });
      }
    } catch (err) {
      console.error("Error fetching user session in Zustand:", err);
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },

  login: async (name, password, showToast, reactivate, permanentDelete) => {
    try {
      set({ loading: true });
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password, reactivate, permanentDelete }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Login failed", "error");
        return { success: false };
      }

      if (data.permanentlyDeleted) {
        showToast(data.message || "Account permanently deleted.", "info");
        return { success: false, permanentlyDeleted: true };
      }

      if (data.isDeactivated) {
        return {
          success: false,
          isDeactivated: true,
          deactivatedAt: data.deactivatedAt,
          permanentDeleteAt: data.permanentDeleteAt,
        };
      }

      set({ user: data.user });
      if (data.restored) {
        showToast(
          data.message || "Account reactivated! Welcome back.",
          "success",
        );
      } else {
        showToast("Welcome back, " + data.user.name + "!", "success");
      }
      return { success: true };
    } catch {
      showToast("Network error. Please try again.", "error");
      return { success: false };
    } finally {
      set({ loading: false });
    }
  },

  register: async (name, password, avatar, showToast) => {
    try {
      set({ loading: true });
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password, avatar }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Registration failed", "error");
        return false;
      }

      set({ user: data.user });
      showToast(
        "Account created! Welcome to Logic Rush, " + data.user.name + "!",
        "success",
      );
      return true;
    } catch {
      showToast("Network error. Please try again.", "error");
      return false;
    } finally {
      set({ loading: false });
    }
  },

  logout: async (showToast) => {
    try {
      set({ loading: true });
      await fetch("/api/auth/logout", { method: "POST" });
      set({ user: null });
      showToast("Logged out successfully.", "info");
    } catch (err) {
      console.error("Logout error in Zustand:", err);
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },

  updateAvatar: async (avatarId, showToast) => {
    try {
      const res = await fetch("/api/auth/update-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: avatarId }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Failed to update avatar", "error");
        return false;
      }

      set({ user: data.user });
      showToast("Profile avatar updated successfully!", "success");
      return true;
    } catch {
      showToast("Network error. Please try again.", "error");
      return false;
    }
  },

  changePassword: async (newPassword, showToast) => {
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Failed to update password", "error");
        return false;
      }

      showToast(
        data.message || "Security PIN updated successfully!",
        "success",
      );
      return true;
    } catch {
      showToast("Network error. Please try again.", "error");
      return false;
    }
  },

  deleteAccount: async (pin, permanent, showToast) => {
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, permanent }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Failed to delete account", "error");
        return false;
      }

      set({ user: null });
      showToast(data.message || "Account deleted.", "info");
      return true;
    } catch {
      showToast("Network error. Please try again.", "error");
      return false;
    }
  },

  // Progress Actions
  fetchProgress: async () => {
    try {
      const res = await fetch("/api/progress");
      if (res.ok) {
        const data = await res.json();
        if (data.progress) {
          set({ progress: data.progress });
        }
      }
    } catch (err) {
      console.error("Error loading progress in Zustand:", err);
    } finally {
      set({ progressLoading: false });
    }
  },

  completeLevel: async (levelId) => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedLevelId: levelId }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.progress) {
          set({ progress: data.progress });
        }
      }
    } catch (err) {
      console.error("Error completing level in Zustand:", err);
    }
  },
}));
