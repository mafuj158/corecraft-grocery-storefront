"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import { useAuthStore } from "@/features/auth/auth-store";
import {
  selectCartTotals,
  selectTotalItemCount,
  useCartStore,
} from "@/features/cart/cart-store";
import { CartItemsSection } from "@/features/checkout/cart-items-section";
import { CouponSection } from "@/features/checkout/coupon-section";
import { DeliveryAddressSection } from "@/features/checkout/delivery-address-section";
import { DeliverySlotSection } from "@/features/checkout/delivery-slot-section";
import { OrderSummary } from "@/features/checkout/order-summary";
import { PaymentMethodSection } from "@/features/checkout/payment-method-section";
import { MIN_ORDER_BDT, formatBdt } from "@/lib/rules";
import { CartItem, DeliverySlot, PaymentMethod } from "@/lib/types";

async function fetchSlots(): Promise<DeliverySlot[]> {
  const { data } = await axios.get<{ slots: DeliverySlot[] }>("/api/slots", {
    timeout: 8000,
  });
  return data.slots;
}

export function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const hasCartHydrated = useCartStore((state) => state.hasHydrated);
  const couponCode = useCartStore((state) => state.couponCode);
  const incrementItem = useCartStore((state) => state.incrementItem);
  const decrementItem = useCartStore((state) => state.decrementItem);
  const removeItem = useCartStore((state) => state.removeItem);

  const session = useAuthStore((state) => state.session);
  const hasAuthHydrated = useAuthStore((state) => state.hasHydrated);
  const savedDelivery = useAuthStore((state) => state.savedDelivery);
  const setSavedDelivery = useAuthStore((state) => state.setSavedDelivery);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [formMessage, setFormMessage] = useState("");

  const slotsQuery = useQuery({
    queryKey: ["delivery-slots"],
    queryFn: fetchSlots,
    staleTime: 30_000,
  });

  const totals = useMemo(
    () => selectCartTotals(items, couponCode),
    [items, couponCode]
  );
  const itemCount = selectTotalItemCount(items);
  const availableSlots = slotsQuery.data?.filter((slot) => !slot.isFull) ?? [];
  const activeSlotId = availableSlots.some(
    (slot) => slot.id === selectedSlotId
  )
    ? selectedSlotId
    : availableSlots[0]?.id ?? "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!totals.meetsMinOrder) {
      setFormMessage(
        `Add ${formatBdt(totals.amountToMinOrderBdt)} more to reach the ${formatBdt(MIN_ORDER_BDT)} minimum.`
      );
      return;
    }
    if (!activeSlotId) {
      setFormMessage("Please select an available delivery slot.");
      return;
    }

    setFormMessage(
      "Order placement will be connected when the orders API is built."
    );
    toast("Checkout is ready. Order placement is coming next.");
  }

  function handleIncrement(item: CartItem) {
    if (item.quantity >= item.stock) {
      toast.error(`Only ${item.stock} ${item.title} available.`);
      return;
    }
    incrementItem(item.productId);
  }

  function handleDecrement(item: CartItem) {
    decrementItem(item.productId);
    if (item.quantity === 1) {
      toast.success(`${item.title} removed from your cart.`);
    }
  }

  function handleRemove(item: CartItem) {
    removeItem(item.productId);
    toast.success(`${item.title} removed from your cart.`);
  }

  if (!hasCartHydrated || !hasAuthHydrated) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-raised" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="h-[520px] animate-pulse rounded-lg bg-surface" />
          <div className="h-72 animate-pulse rounded-lg bg-surface" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-raised text-primary">
          <FiShoppingBag className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Browse fresh groceries and add a few favourites to get started.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-on-primary"
        >
          <FiArrowLeft aria-hidden="true" />
          Continue shopping
        </Link>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-2xl font-bold">
          Sign in to continue
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your cart is saved. Sign in to prepare your delivery.
        </p>
        <Link
          href="/login?redirect=/checkout"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-on-primary"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const canContinue =
    totals.meetsMinOrder &&
    Boolean(activeSlotId) &&
    savedDelivery.phone.trim().length > 0 &&
    savedDelivery.address.trim().length > 0;

  return (
    <div className="container px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-primary"
      >
        <FiArrowLeft aria-hidden="true" />
        Back to groceries
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Almost there
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
            Checkout
          </h1>
        </div>
        <p className="text-xs text-muted">
          {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        <div className="space-y-4">
          <CartItemsSection
            items={items}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
            onRemove={handleRemove}
          />
          <CouponSection subtotalBdt={totals.subtotalBdt} />
          <DeliveryAddressSection
            details={savedDelivery}
            onChange={setSavedDelivery}
          />
          <DeliverySlotSection
            slots={slotsQuery.data}
            isLoading={slotsQuery.isLoading}
            isError={slotsQuery.isError}
            selectedSlotId={activeSlotId}
            onSelect={setSelectedSlotId}
            onRetry={() => void slotsQuery.refetch()}
          />
          <PaymentMethodSection
            value={paymentMethod}
            onChange={setPaymentMethod}
          />
        </div>
        <OrderSummary
          totals={totals}
          canContinue={canContinue}
          message={formMessage}
        />
      </form>
    </div>
  );
}
