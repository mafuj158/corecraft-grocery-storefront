"use client";

import Link from "next/link";
import { FiAlertCircle, FiArrowRight, FiShoppingBag, FiX } from "react-icons/fi";
import {
  selectCartTotals,
  selectTotalItemCount,
  useCartStore,
} from "@/features/cart/cart-store";
import {
  DELIVERY_FEE_BDT,
  MIN_ORDER_BDT,
  formatBdt,
} from "@/lib/rules";

export function CartBar() {
  const items = useCartStore((state) => state.items);
  const couponCode = useCartStore((state) => state.couponCode);
  const couponNotice = useCartStore((state) => state.couponNotice);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const dismissCouponNotice = useCartStore((state) => state.dismissCouponNotice);

  if (!hasHydrated) {
    return null;
  }

  const totalCount = selectTotalItemCount(items);
  if (totalCount === 0 && !couponNotice) {
    return null;
  }

  const totals = selectCartTotals(items, couponCode);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md">
      {couponNotice && (
        <div className="border-b border-highlight/30 bg-highlight/15 px-4 py-1.5 text-xs text-highlight">
          <div className="container mx-auto flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FiAlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {couponNotice}
            </span>
            <button
              type="button"
              onClick={dismissCouponNotice}
              aria-label="Dismiss coupon notice"
              className="rounded p-0.5 hover:bg-highlight/20"
            >
              <FiX className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {totalCount > 0 && (
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-raised text-primary">
                <FiShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="price-bdt truncate text-sm font-semibold text-text">
                  {totalCount} {totalCount === 1 ? "item" : "items"} ·{" "}
                  <span className="text-primary">
                    {formatBdt(totals.discountedSubtotalBdt)}
                  </span>
                </p>

                {!totals.meetsMinOrder ? (
                  <p className="price-bdt truncate text-[11px] font-medium text-highlight">
                    Add {formatBdt(totals.amountToMinOrderBdt)} more for{" "}
                    {formatBdt(MIN_ORDER_BDT)} minimum
                  </p>
                ) : !totals.qualifiesFreeDelivery ? (
                  <p className="price-bdt truncate text-[11px] text-muted">
                    Add{" "}
                    <span className="font-semibold text-text">
                      {formatBdt(totals.amountToFreeDeliveryBdt)}
                    </span>{" "}
                    more for free delivery (saves {formatBdt(DELIVERY_FEE_BDT)})
                  </p>
                ) : (
                  <p className="truncate text-[11px] font-medium text-primary">
                    Free Dhaka delivery unlocked
                  </p>
                )}
              </div>
            </div>
          </div>

          <Link
            href="/checkout"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            <span>{totals.meetsMinOrder ? "Checkout" : "View Cart"}</span>
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
