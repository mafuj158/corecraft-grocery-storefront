"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { FiRefreshCw } from "react-icons/fi";
import { useAuthStore } from "@/features/auth/auth-store";
import { OrderCard } from "@/features/orders/order-card";
import {
  OrdersEmptyState,
  OrdersErrorState,
  OrdersLoadingState,
  OrdersSignInState,
} from "@/features/orders/orders-page-states";
import { OrderRecord } from "@/lib/types";

interface OrdersResponse {
  orders: OrderRecord[];
}

async function fetchOrders(token: string): Promise<OrderRecord[]> {
  const { data } = await axios.get<OrdersResponse>("/api/orders", {
    timeout: 8000,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data.orders;
}

function getOrdersErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)
      ?.message;
    if (message) return message;
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Check your connection and retry.";
    }
    if (!error.response) {
      return "Could not reach your orders. Check your connection and retry.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Could not load your orders. Please retry.";
}

export function OrdersPage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const hasAuthHydrated = useAuthStore((state) => state.hasHydrated);
  const logout = useAuthStore((state) => state.logout);

  const ordersQuery = useQuery({
    queryKey: ["orders", session?.user.id],
    queryFn: () => {
      if (!session?.accessToken) {
        throw new Error("Sign in to load your orders.");
      }
      return fetchOrders(session.accessToken);
    },
    enabled: hasAuthHydrated && Boolean(session?.accessToken),
    staleTime: 60_000,
    networkMode: "always",
    retry: 0,
  });

  const sessionExpired =
    ordersQuery.isError &&
    axios.isAxiosError(ordersQuery.error) &&
    ordersQuery.error.response?.status === 401;

  useEffect(() => {
    if (!sessionExpired) return;
    logout();
    router.replace("/login?redirect=/orders");
  }, [sessionExpired, logout, router]);

  if (!hasAuthHydrated || sessionExpired) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-raised" />
        <OrdersLoadingState />
      </div>
    );
  }

  if (!session) {
    return <OrdersSignInState />;
  }

  return (
    <div className="container py-6 sm:py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
          My Orders
        </h1>
        <button
          type="button"
          onClick={() => void ordersQuery.refetch()}
          disabled={ordersQuery.isFetching}
          aria-label="Refresh orders"
          className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
        >
          <FiRefreshCw
            className={ordersQuery.isFetching ? "animate-spin" : ""}
            aria-hidden="true"
          />
        </button>
      </div>

      {ordersQuery.isPending && <OrdersLoadingState />}

      {ordersQuery.isError && !sessionExpired && (
        <OrdersErrorState
          message={getOrdersErrorMessage(ordersQuery.error)}
          isFetching={ordersQuery.isFetching}
          onRetry={() => void ordersQuery.refetch()}
        />
      )}

      {ordersQuery.isSuccess && ordersQuery.data.length === 0 && (
        <OrdersEmptyState />
      )}

      {ordersQuery.isSuccess && ordersQuery.data.length > 0 && (
        <div className="mt-5 space-y-3">
          {ordersQuery.data.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
