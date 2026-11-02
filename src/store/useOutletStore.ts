import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Outlet } from "@/types";

interface OutletState {
  selectedOutlet: Outlet | null;
  isQrLocked: boolean;
  qrToken: string | null;
  setOutlet: (outlet: Outlet) => boolean; // returns false if locked and prevents switch
  setQrLock: (outlet: Outlet, qrToken: string) => void;
  unlockOutlet: () => void;
  clearOutlet: () => boolean;
}

export const useOutletStore = create<OutletState>()(
  persist(
    (set, get) => ({
      selectedOutlet: null,
      isQrLocked: false,
      qrToken: null,

      setOutlet: (outlet: Outlet) => {
        const state = get();
        // If locked to a different outlet by QR code, prevent switching
        if (state.isQrLocked && state.selectedOutlet?._id !== outlet._id) {
          return false;
        }
        set({ selectedOutlet: outlet });
        return true;
      },

      setQrLock: (outlet: Outlet, qrToken: string) => {
        set({
          selectedOutlet: outlet,
          isQrLocked: true,
          qrToken,
        });
      },

      unlockOutlet: () => {
        set({
          isQrLocked: false,
          qrToken: null,
        });
      },

      clearOutlet: () => {
        const state = get();
        if (state.isQrLocked) {
          return false;
        }
        set({ selectedOutlet: null });
        return true;
      },
    }),
    {
      name: "qp_outlet",
    }
  )
);
