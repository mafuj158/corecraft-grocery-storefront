"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiMapPin,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiTruck,
} from "react-icons/fi";
import { useAuthStore } from "@/features/auth/auth-store";
import {
  selectCartTotals,
  selectTotalItemCount,
  useCartStore,
} from "@/features/cart/cart-store";
import { DHAKA_AREAS } from "@/lib/dummy-data";
import {
  DELIVERY_FEE_BDT,
  FREE_DELIVERY_ABOVE_BDT,
  MIN_ORDER_BDT,
  formatBdt,
} from "@/lib/rules";
import { DeliverySlot, PaymentMethod } from "@/lib/types";

async function fetchSlots(): Promise<DeliverySlot[]> {
  const { data } = await axios.get<{ slots: DeliverySlot[] }>("/api/slots", {
    timeout: 8000,
  });
  return data.slots;
}

export default function CheckoutPage() {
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
    () =>
      selectCartTotals(
        items,
        couponCode
      ),
    [items, couponCode]
  );
  const itemCount = selectTotalItemCount(items);
  const selectableSlots =
    slotsQuery.data?.filter((slot) => !slot.isFull) ?? [];
  const activeSlotId = selectableSlots.some(
    (slot) => slot.id === selectedSlotId
  )
    ? selectedSlotId
    : selectableSlots[0]?.id ?? "";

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
    setFormMessage("Order placement will be connected when the orders API is built.");
    toast("Checkout is ready. Order placement is coming next.");
  }

  function handleIncrement(productId: number, title: string, quantity: number, stock: number) {
    if (quantity >= stock) {
      toast.error(`Only ${stock} ${title} available.`);
      return;
    }
    incrementItem(productId);
  }

  function handleDecrement(productId: number, title: string, quantity: number) {
    decrementItem(productId);
    if (quantity === 1) {
      toast.success(`${title} removed from your cart.`);
    }
  }

  function handleRemove(productId: number, title: string) {
    removeItem(productId);
    toast.success(`${title} removed from your cart.`);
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
        <h1 className="mt-4 font-heading text-2xl font-bold">Your cart is empty</h1>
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
        <h1 className="font-heading text-2xl font-bold">Sign in to continue</h1>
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
          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">1</span>
                Your items
              </h2>
              <Link href="/" className="text-xs font-medium text-primary hover:underline">
                Add more
              </Link>
            </div>
            <div className="mt-3 divide-y divide-border">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3 py-3">
                  <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-md bg-raised">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="72px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold">{item.title}</h3>
                    <p className="price-bdt mt-1 text-xs text-primary">
                      {formatBdt(item.priceBdt)} each
                    </p>
                    <div className="mt-2 flex w-fit items-center gap-3 rounded-md border border-border bg-background px-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.title} quantity`}
                        onClick={() =>
                          handleDecrement(
                            item.productId,
                            item.title,
                            item.quantity
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center text-muted hover:text-primary"
                      >
                        <FiMinus aria-hidden="true" />
                      </button>
                      <span className="price-bdt min-w-4 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.title} quantity`}
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          handleIncrement(
                            item.productId,
                            item.title,
                            item.quantity,
                            item.stock
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center text-muted hover:text-primary disabled:opacity-40"
                      >
                        <FiPlus aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end justify-between">
                    <span className="price-bdt text-sm font-semibold">
                      {formatBdt(item.priceBdt * item.quantity)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => handleRemove(item.productId, item.title)}
                      className="p-1 text-muted transition-colors hover:text-error"
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">2</span>
              Delivery address
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-muted">
                Phone number
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  value={savedDelivery.phone}
                  onChange={(event) =>
                    setSavedDelivery({ phone: event.target.value })
                  }
                  placeholder="01XXXXXXXXX"
                  className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
                />
              </label>
              <label className="text-xs font-medium text-muted">
                Area
                <select
                  name="area"
                  value={savedDelivery.area}
                  onChange={(event) =>
                    setSavedDelivery({ area: event.target.value })
                  }
                  className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-text focus:border-primary focus:outline-none"
                >
                  {DHAKA_AREAS.map((dhakaArea) => (
                    <option key={dhakaArea} value={dhakaArea}>
                      {dhakaArea}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-medium text-muted sm:col-span-2">
                House, road and delivery instructions
                <textarea
                  name="address"
                  autoComplete="street-address"
                  required
                  rows={3}
                  value={savedDelivery.address}
                  onChange={(event) =>
                    setSavedDelivery({ address: event.target.value })
                  }
                  placeholder="House number, road, block and nearby landmark"
                  className="mt-1.5 w-full resize-y rounded-md border border-border bg-background px-3 py-2.5 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
              <FiMapPin aria-hidden="true" />
              Your details are saved on this device for your next order.
            </p>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">3</span>
              Delivery time
            </h2>
            <p className="mt-1 text-xs text-muted">
              Choose a 2-hour window. Available from 2 hours from now.
            </p>
            {slotsQuery.isLoading && (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[0, 1, 2].map((slot) => (
                  <div key={slot} className="h-16 animate-pulse rounded-md bg-raised" />
                ))}
              </div>
            )}
            {slotsQuery.isError && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-error/30 bg-error/10 p-3 text-xs text-error">
                <span className="flex items-center gap-2">
                  <FiAlertCircle aria-hidden="true" />
                  Could not load delivery slots.
                </span>
                <button
                  type="button"
                  onClick={() => void slotsQuery.refetch()}
                  className="shrink-0 font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}
            {slotsQuery.isSuccess && selectableSlots.length === 0 && (
              <p className="mt-4 rounded-md border border-highlight/30 bg-highlight/10 p-3 text-xs text-highlight">
                No delivery slots are currently available. Please check again shortly.
              </p>
            )}
            {slotsQuery.data && selectableSlots.length > 0 && (
              <div className="mt-4 space-y-4">
                {(["Today", "Tomorrow"] as const).map((dateLabel) => {
                  const daySlots = slotsQuery.data.filter(
                    (slot) => slot.dateLabel === dateLabel
                  );
                  if (daySlots.length === 0) return null;
                  return (
                    <div key={dateLabel}>
                      <p className="mb-2 text-xs font-semibold text-text">{dateLabel}</p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {daySlots.map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={slot.isFull}
                            aria-pressed={activeSlotId === slot.id}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`min-h-[58px] rounded-md border px-2.5 py-2 text-left transition-colors ${
                              activeSlotId === slot.id
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background text-text hover:border-primary/50"
                            } disabled:cursor-not-allowed disabled:opacity-45`}
                          >
                            <span className="flex items-center justify-between gap-1 text-xs font-semibold">
                              <span>{slot.windowLabel}</span>
                              {activeSlotId === slot.id && <FiCheck aria-hidden="true" />}
                            </span>
                            <span className="mt-1 block text-[10px] text-muted">
                              {slot.isFull ? "Full" : `${slot.remaining} slots left`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
              <FiClock aria-hidden="true" />
              Delivery windows run until 10:00 PM (Dhaka time).
            </p>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">4</span>
              Payment method
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {([
                ["cod", "Cash on delivery", "Pay when your groceries arrive"],
                ["bkash", "bKash", "Pay with bKash"],
              ] as const).map(([method, title, description]) => (
                <label
                  key={method}
                  className={`flex min-h-[64px] cursor-pointer items-center gap-3 rounded-md border p-3 ${
                    paymentMethod === method
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-primary"
                  />
                  <span>
                    <span className="block text-xs font-semibold">{title}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{description}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-lg border border-border bg-surface p-4 sm:p-5 lg:sticky lg:top-24">
          <h2 className="font-heading text-base font-bold">Order summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3 text-muted">
              <span>Subtotal</span>
              <span className="price-bdt text-text">{formatBdt(totals.subtotalBdt)}</span>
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
                {totals.deliveryFeeBdt === 0 ? "Free" : formatBdt(totals.deliveryFeeBdt)}
              </span>
            </div>
            {totals.deliveryFeeBdt > 0 &&
              totals.discountedSubtotalBdt <= FREE_DELIVERY_ABOVE_BDT && (
              <p className="rounded-md bg-raised p-2 text-[11px] text-muted">
                Add{" "}
                {formatBdt(totals.amountToFreeDeliveryBdt)} more for free delivery.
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

          {formMessage && (
            <p
              role="status"
              className="mt-4 rounded-md border border-primary/30 bg-primary/10 p-3 text-xs text-primary"
            >
              {formMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={!canContinue}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            Continue to place order
          </button>
          <p className="mt-2 text-center text-[10px] leading-relaxed text-muted">
            Order confirmation will be enabled with the orders API.
          </p>
          <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-[11px] text-muted">
            <FiMapPin className="text-primary" aria-hidden="true" />
            Delivering across Dhaka · ৳{DELIVERY_FEE_BDT} standard delivery
          </div>
        </aside>
      </form>
    </div>
  );
}
