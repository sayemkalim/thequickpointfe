import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  refreshRewards: () => Promise<number>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) =>
        set({
          token,
          user,
          isAuthenticated: true,
        }),
      updateUser: (userData) =>
        set((state) => {
          const updated = state.user ? { ...state.user, ...userData } : null;
          if (userData.rewardPoints !== undefined && typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("qp_rewards_updated", {
                detail: { balance: userData.rewardPoints },
              })
            );
          }
          return { user: updated };
        }),
      refreshRewards: async () => {
        try {
          const { rewardApi } = await import("@/lib/api/endpoints");
          const res = await rewardApi.getSummary();
          if (res && res.success && res.data) {
            const freshBalance = Number(res.data.balance || 0);
            set((state) => ({
              user: state.user
                ? { ...state.user, rewardPoints: freshBalance }
                : null,
            }));
            if (typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent("qp_rewards_updated", {
                  detail: { balance: freshBalance },
                })
              );
            }
            return freshBalance;
          }
        } catch {
          // ignore background network error
        }
        return get().user?.rewardPoints || 0;
      },
      logout: () =>
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "qp_auth",
    }
  )
);
