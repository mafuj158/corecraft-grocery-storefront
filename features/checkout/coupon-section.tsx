"use client";

import { KeyboardEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { FiRefreshCw, FiTag, FiX } from "react-icons/fi";
import { useCartStore } from "@/features/cart/cart-store";
import { formatBdt } from "@/lib/rules";
import { CouponValidationResponse } from "@/lib/types";

interface CouponSectionProps {
  subtotalBdt: number;
}

interface ValidateCouponInput {
  code: string;
  subtotal: number;
}

function getCouponRequestError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const response = error.response?.data as
      | { reason?: string; message?: string }
      | undefined;
    if (response?.reason || response?.message) {
      return response.reason ?? response.message ?? "Coupon validation failed.";
    }
    if (!error.response) {
      return "Could not reach the coupon service. Check your connection and retry.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Coupon validation failed. Please retry.";
}

export function CouponSection({ subtotalBdt }: CouponSectionProps) {
  const couponCode = useCartStore((state) => state.couponCode);
  const couponNotice = useCartStore((state) => state.couponNotice);
  const applyCouponCode = useCartStore((state) => state.applyCouponCode);
  const clearCoupon = useCartStore((state) => state.clearCoupon);
  const dismissCouponNotice = useCartStore(
    (state) => state.dismissCouponNotice
  );
  const [codeInput, setCodeInput] = useState(couponCode ?? "");

  const mutation = useMutation({
    networkMode: "always",
    mutationFn: async ({ code, subtotal }: ValidateCouponInput) => {
      const { data } = await axios.post<CouponValidationResponse>(
        "/api/coupons/validate",
        { code, subtotal },
        { timeout: 8000 }
      );
      return data;
    },
    onSuccess: (result) => {
      if (!result.valid) {
        toast.error(result.reason ?? "This coupon cannot be applied.");
        return;
      }

      const applied = applyCouponCode(result.code);
      if (!applied.valid) {
        toast.error(
          applied.reason ?? "Your cart no longer qualifies for this coupon."
        );
        return;
      }

      toast.success(
        result.freeDelivery
          ? "Free delivery coupon applied."
          : `${result.code} applied. You save ${formatBdt(result.discount)}.`
      );
    },
  });

  function applyCoupon() {
    if (mutation.isPending) return;
    if (!codeInput.trim()) {
      toast.error("Enter a coupon code first.");
      return;
    }

    mutation.mutate({ code: codeInput, subtotal: subtotalBdt });
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      applyCoupon();
    }
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-base font-bold">
        <FiTag className="text-primary" aria-hidden="true" />
        Promo code
      </h2>
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={codeInput}
          onChange={(event) => {
            mutation.reset();
            setCodeInput(event.target.value);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Enter coupon code"
          aria-label="Coupon code"
          autoComplete="off"
          className="min-h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm uppercase text-text placeholder:normal-case placeholder:text-muted focus:border-primary focus:outline-none"
        />
        <button
          type="button"
          onClick={applyCoupon}
          disabled={mutation.isPending}
          className="min-w-[82px] rounded-md border border-primary/50 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-wait disabled:opacity-50"
        >
          {mutation.isPending ? "Checking..." : "Apply"}
        </button>
      </div>

      {mutation.isError && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-md border border-error/30 bg-error/10 p-3 text-xs text-error"
        >
          <span>{getCouponRequestError(mutation.error)}</span>
          <button
            type="button"
            onClick={() =>
              mutation.mutate({ code: codeInput, subtotal: subtotalBdt })
            }
            disabled={mutation.isPending}
            className="inline-flex shrink-0 items-center gap-1 font-semibold underline disabled:opacity-60"
          >
            <FiRefreshCw
              className={mutation.isPending ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Retry
          </button>
        </div>
      )}

      {couponCode && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs">
          <span className="font-medium text-primary">{couponCode} applied</span>
          <button
            type="button"
            onClick={() => {
              clearCoupon("Coupon removed.");
              setCodeInput("");
              toast("Coupon removed.");
            }}
            className="font-medium text-muted underline underline-offset-2 hover:text-text"
          >
            Remove
          </button>
        </div>
      )}

      {couponNotice && (
        <p
          role="status"
          className="mt-3 flex items-start justify-between gap-2 rounded-md border border-highlight/30 bg-highlight/10 p-2.5 text-xs text-highlight"
        >
          <span>{couponNotice}</span>
          <button
            type="button"
            onClick={dismissCouponNotice}
            aria-label="Dismiss coupon notice"
            className="shrink-0 rounded p-0.5 hover:bg-highlight/20"
          >
            <FiX aria-hidden="true" />
          </button>
        </p>
      )}

      <p className="mt-2 text-[11px] text-muted">
        Try WELCOME10, FLAT100 or FREESHIP.
      </p>
    </section>
  );
}
