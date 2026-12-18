"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  PricingSummary,
  computeTotals,
  validateCouponForSubtotal,
} from "@/lib/pricing";
import { CartItem, Product } from "@/lib/types";

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponNotice: string | null;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (product: Product) => void;
  incrementItem: (productId: number) => void;
  decrementItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  applyCouponCode: (rawCode: string) => { valid: boolean; reason: string | null };
  clearCoupon: (notice?: string) => void;
  dismissCouponNotice: () => void;
  clearCart: () => void;
}

function getItemsSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);
}

/**
 * Enforces the plan's auto-remove rule: if item removal drops the cart below
 * the coupon's minimum or ৳500 post-discount minimum, clear the coupon and notify.
 */
function reconcileCoupon(
  nextItems: CartItem[],
  currentCoupon: string | null
): { couponCode: string | null; couponNotice: string | null } {
  if (!currentCoupon) {
    return { couponCode: null, couponNotice: null };
  }

  if (nextItems.length === 0) {
    return { couponCode: null, couponNotice: null };
  }

  const subtotal = getItemsSubtotal(nextItems);
  const check = validateCouponForSubtotal(currentCoupon, subtotal);
  if (!check.valid) {
    return {
      couponCode: null,
      couponNotice: `Coupon ${currentCoupon} removed: ${check.reason ?? "cart no longer qualifies."}`,
    };
  }

  return { couponCode: currentCoupon, couponNotice: null };
}

export function selectCartTotals(
  items: CartItem[],
  couponCode: string | null
): PricingSummary {
  return computeTotals(
    items.map((item) => ({
      unitPriceBdt: item.priceBdt,
      quantity: item.quantity,
    })),
    couponCode
  );
}

export function selectTotalItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponNotice: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (product) => {
        if (product.stock <= 0) return;
        const { items } = get();
        const existing = items.find((i) => i.productId === product.id);

        if (existing) {
          if (existing.quantity >= product.stock) return;
          const nextItems = items.map((i) =>
            i.productId === product.id
              ? {
                  ...i,
                  stock: product.stock,
                  priceBdt: product.priceBdt,
                  quantity: Math.min(product.stock, i.quantity + 1),
                }
              : i
          );
          set({ items: nextItems, couponNotice: null });
          return;
        }

        const newItem: CartItem = {
          productId: product.id,
          title: product.title,
          priceBdt: product.priceBdt,
          thumbnail: product.thumbnail,
          stock: product.stock,
          quantity: 1,
        };
        set({ items: [...items, newItem], couponNotice: null });
      },

      incrementItem: (productId) => {
        const { items } = get();
        const nextItems = items.map((item) =>
          item.productId === productId && item.quantity < item.stock
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        set({ items: nextItems, couponNotice: null });
      },

      decrementItem: (productId) => {
        const { items, couponCode } = get();
        const nextItems = items
          .map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity - 1 }
              : item
          )
          .filter((item) => item.quantity > 0);

        const reconciled = reconcileCoupon(nextItems, couponCode);
        set({
          items: nextItems,
          couponCode: reconciled.couponCode,
          couponNotice: reconciled.couponNotice,
        });
      },

      removeItem: (productId) => {
        const { items, couponCode } = get();
        const nextItems = items.filter((item) => item.productId !== productId);
        const reconciled = reconcileCoupon(nextItems, couponCode);
        set({
          items: nextItems,
          couponCode: reconciled.couponCode,
          couponNotice: reconciled.couponNotice,
        });
      },

      applyCouponCode: (rawCode) => {
        const subtotal = getItemsSubtotal(get().items);
        const check = validateCouponForSubtotal(rawCode, subtotal);
        if (!check.valid || !check.coupon) {
          return { valid: false, reason: check.reason };
        }
        set({ couponCode: check.coupon.code, couponNotice: null });
        return { valid: true, reason: null };
      },

      clearCoupon: (notice) =>
        set({ couponCode: null, couponNotice: notice ?? null }),

      dismissCouponNotice: () => set({ couponNotice: null }),

      clearCart: () =>
        set({ items: [], couponCode: null, couponNotice: null }),
    }),
    {
      name: "dhakafresh:cart:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
