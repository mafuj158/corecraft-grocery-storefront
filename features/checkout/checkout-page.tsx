"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { FiArrowLeft, FiShoppingBag } from "react-icons/fi";
import { useRouter } from "next/navigation";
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
import {
  CartItem,
  DeliverySlot,
  OrderRecord,
  PaymentMethod,
} from "@/lib/types";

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
  const clearCart = useCartStore((state) => state.clearCart);

  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  const hasAuthHydrated = useAuthStore((state) => state.hasHydrated);
  const savedDelivery = useAuthStore((state) => state.savedDelivery);
  const setSavedDelivery = useAuthStore((state) => state.setSavedDelivery);
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const idempotencyAttempt = useRef<{ fingerprint: string; key: string } | null>(
    null
  );

  const slotsQuery = useQuery({
    queryKey: ["delivery-slots"],
    queryFn: fetchSlots,
    staleTime: 30_000,
    networkMode: "always",
    retry: 0,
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

  const orderMutation = useMutation({
    networkMode: "always",
    mutationFn: async ({
      payload,
      idempotencyKey,
    }: {
      payload: {
        items: Array<{ productId: number; quantity: number }>;
        slotId: string;
        phone: string;
        area: string;
        address: string;
        paymentMethod: PaymentMethod;
        couponCode: string | null;
      };
      idempotencyKey: string;
    }) => {
      const { data } = await axios.post<OrderRecord>(
        "/api/orders",
        payload,
        {
          timeout: 8000,
          headers: {
            "Idempotency-Key": idempotencyKey,
            Authorization: `Bearer ${session?.accessToken ?? ""}`,
          },
        }
      );
      return data;
    },
    onSuccess: () => {
      clearCart();
      toast.success("Your order has been placed.");
      router.push("/orders?placed=1");
    },
    onError: (error: unknown) => {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      if (status === 401) {
        logout();
        toast.error("Your session expired. Sign in again to continue.");
        router.push("/login?redirect=/checkout");
        return;
      }

      if (status === 409) {
        void slotsQuery.refetch();
      }

      toast.error(getOrderErrorMessage(error));
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!totals.meetsMinOrder) {
      toast.error(
        `Add ${formatBdt(totals.amountToMinOrderBdt)} more to reach the ${formatBdt(MIN_ORDER_BDT)} minimum.`
      );
      return;
    }
    if (!activeSlotId) {
      toast.error("Please select an available delivery slot.");
      return;
    }

    if (!session) {
      router.push("/login?redirect=/checkout");
      return;
    }

    const payload = {
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      slotId: activeSlotId,
      phone: savedDelivery.phone,
      area: savedDelivery.area,
      address: savedDelivery.address,
      paymentMethod,
      couponCode,
    };
    const fingerprint = JSON.stringify(payload);
    if (idempotencyAttempt.current?.fingerprint !== fingerprint) {
      const key =
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      idempotencyAttempt.current = { fingerprint, key };
    }

    orderMutation.mutate({
      payload,
      idempotencyKey: idempotencyAttempt.current.key,
    });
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
            isFetching={slotsQuery.isFetching}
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
          isSubmitting={orderMutation.isPending}
          errorMessage={
            orderMutation.isError
              ? getOrderErrorMessage(orderMutation.error)
              : null
          }
        />
      </form>
    </div>
  );
}

function getOrderErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseMessage = (
      error.response?.data as { message?: string } | undefined
    )?.message;
    if (responseMessage) return responseMessage;
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Retry safely; duplicate orders are prevented.";
    }
    if (!error.response) {
      return "Network error. Your cart is saved; retry when you are connected.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Could not place your order. Please retry.";
}
