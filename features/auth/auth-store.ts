"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { AuthSession } from "@/lib/types";

export const AUTH_COOKIE_NAME = "dhakafresh_token";

export interface SavedDeliveryDetails {
  phone: string;
  area: string;
  address: string;
}

interface AuthState {
  session: AuthSession | null;
  savedDelivery: SavedDeliveryDetails;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSession: (session: AuthSession) => void;
  logout: () => void;
  setSavedDelivery: (patch: Partial<SavedDeliveryDetails>) => void;
}

const DEFAULT_SAVED_DELIVERY: SavedDeliveryDetails = {
  phone: "01711000111",
  area: "Dhanmondi",
  address: "House 18, Road 9/A, Dhanmondi, Dhaka",
};

function setAuthCookie(token: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(
    token
  )}; Path=/; Max-Age=7200; SameSite=Lax`;
}

function clearAuthCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      savedDelivery: DEFAULT_SAVED_DELIVERY,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      setSession: (session) => {
        setAuthCookie(session.accessToken);
        set({ session });
      },

      logout: () => {
        clearAuthCookie();
        set({ session: null });
      },

      setSavedDelivery: (patch) =>
        set({
          savedDelivery: {
            ...get().savedDelivery,
            ...patch,
          },
        }),
    }),
    {
      name: "dhakafresh:auth:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        session: state.session,
        savedDelivery: state.savedDelivery,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.session?.accessToken) {
          setAuthCookie(state.session.accessToken);
        }
        state?.setHasHydrated(true);
      },
    }
  )
);
