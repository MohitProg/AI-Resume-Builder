import { create } from "zustand";

interface AuthState {
  user: { token: string; name: string; email: string } | null;
  setUser: (token: string, name: string, email: string) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (token: string, name: string, email: string) =>
    set({ user: { token, name, email } }),
  clearUser: () => set({ user: null }),
}));


