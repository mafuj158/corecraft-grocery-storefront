"use client";

import { FiLoader, FiMapPin, FiTruck } from "react-icons/fi";
import { PricingSummary } from "@/lib/pricing";
import {
  DELIVERY_FEE_BDT,
  FREE_DELIVERY_ABOVE_BDT,
  MIN_ORDER_BDT,
  formatBdt,
} from "@/lib/rules";

interface OrderSummaryProps {
  totals: PricingSummary;
  canContinue: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
}

export function OrderSummary({
  totals,
  canContinue,
  isSubmitting,
  errorMessage,
}: OrderSummaryProps) {
  return (
    <aside className="rounded-lg border border-border bg-surface p-4 sm:p-5 lg:sticky lg:top-24">
      <h2 className="font-heading text-base font-bold">Order summary</h2>
      <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-3 text-muted">
          <span>Subtotal</span>
          <span className="price-bdt text-text">
            {formatBdt(totals.subtotalBdt)}
          </span>
        </div>
        {totals.appliedCoupon && totals.discountBdt > 0 && (
          <div className="flex justify-between gap-3 text-primary">
            <span>{totals.appliedCoupon.code} discount</span>
            <span className="price-bdt">−{formatBdt(totals.discountBdt)}</span>
          </div>
        )}
        <div className="flex justify-between gap-3 text-muted">
          <span className="flex items-center gap-1.5">
            <FiTruck aria-hidden="true" />
            Delivery
          </span>
          <span className="price-bdt text-text">
            {totals.deliveryFeeBdt === 0
              ? "Free"
              : formatBdt(totals.deliveryFeeBdt)}
          </span>
        </div>
        {totals.deliveryFeeBdt > 0 &&
          totals.discountedSubtotalBdt <= FREE_DELIVERY_ABOVE_BDT && (
            <p className="rounded-md bg-raised p-2 text-[11px] text-muted">
              Add {formatBdt(totals.amountToFreeDeliveryBdt)} more for free
              delivery.
            </p>
          )}
        <div className="border-t border-border pt-3">
          <div className="flex items-end justify-between gap-3">
            <span className="font-semibold">Total</span>
            <span className="price-bdt text-xl font-bold text-primary">
              {formatBdt(totals.totalBdt)}
            </span>
          </div>
          {!totals.meetsMinOrder && (
            <p className="mt-2 rounded-md border border-highlight/30 bg-highlight/10 p-2.5 text-xs text-highlight">
              Add {formatBdt(totals.amountToMinOrderBdt)} more to meet the{" "}
              {formatBdt(MIN_ORDER_BDT)} minimum order.
            </p>
          )}
          {totals.meetsMinOrder && totals.qualifiesFreeDelivery && (
            <p className="mt-2 text-[11px] font-medium text-primary">
              You unlocked free delivery.
            </p>
          )}
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-error/30 bg-error/10 p-3 text-xs text-error"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={!canContinue || isSubmitting}
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isSubmitting ? (
          <>
            <FiLoader className="animate-spin" aria-hidden="true" />
            Placing order...
          </>
        ) : errorMessage ? (
          "Retry order"
        ) : (
          "Place order"
        )}
      </button>
      <p className="mt-2 text-center text-[10px] leading-relaxed text-muted">
        Product prices and stock are checked again before the order is placed.
      </p>
      <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-[11px] text-muted">
        <FiMapPin className="text-primary" aria-hidden="true" />
        Delivering across Dhaka · ৳{DELIVERY_FEE_BDT} standard delivery
      </div>
    </aside>
  );
}
