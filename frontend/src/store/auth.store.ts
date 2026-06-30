import { create } from "zustand";

interface AuthState {
  user: { token: string; name: string; email: string } | null;
  setUser: (token: string, name: string, email: string) => void;
  clearUser: () => void;
}

interface StepStore {
  steps: number;
  moveforwad: () => void;
  movebackward: () => void;
  clearSteps: () => void;
  onMoveJump:(num:number)=>void;
}
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (token: string, name: string, email: string) =>
    set({ user: { token, name, email } }),
  clearUser: () => set({ user: null }),
}));

export const useCompletionStepStore = create<StepStore>((set) => ({
  steps: 0,
  moveforwad: () =>
    set((state) => ({
      steps: state.steps + 1,
    })),

  onMoveJump: (step:number) =>
    set((state) => ({
      steps: step,
    })),

  movebackward: () =>
    set((state) => ({
      steps: state.steps - 1,
    })),

  clearSteps: () =>
    set({
      steps: 0,
    }),
}));
