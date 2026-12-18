"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FiArrowRight, FiLogOut } from "react-icons/fi";
import { useAuthStore } from "@/features/auth/auth-store";
import { getOrdersErrorMessage } from "@/features/orders/orders-error";
import { useOrdersQuery } from "@/features/orders/use-orders-query";
import { ProfileOrderStats } from "@/features/profile/profile-order-stats";
import { ProfileUserCard } from "@/features/profile/profile-user-card";

export function ProfilePage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const hasAuthHydrated = useAuthStore((state) => state.hasHydrated);
  const logout = useAuthStore((state) => state.logout);
  const ordersQuery = useOrdersQuery();

  const sessionExpired =
    ordersQuery.isError &&
    axios.isAxiosError(ordersQuery.error) &&
    ordersQuery.error.response?.status === 401;

  useEffect(() => {
    if (!hasAuthHydrated) return;
    if (sessionExpired) logout();
    if (!session || sessionExpired) {
      router.replace("/login?redirect=/profile");
    }
  }, [hasAuthHydrated, logout, router, session, sessionExpired]);

  if (!hasAuthHydrated || !session || sessionExpired) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-raised" />
        <p className="mt-3 text-sm text-muted" role="status">
          {sessionExpired ? "Your session expired. Redirecting..." : "Loading profile..."}
        </p>
        <div className="mt-6 h-36 animate-pulse rounded-lg bg-surface" />
      </div>
    );
  }

  return (
    <div className="container py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your account
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-muted transition-colors hover:border-error/40 hover:text-error"
        >
          <FiLogOut aria-hidden="true" />
          Sign out
        </button>
      </div>

      <ProfileUserCard user={session.user} />
      <ProfileOrderStats
        orders={ordersQuery.data}
        isLoading={ordersQuery.isPending}
        isFetching={ordersQuery.isFetching}
        errorMessage={
          ordersQuery.isError && !sessionExpired
            ? getOrdersErrorMessage(ordersQuery.error)
            : null
        }
        onRetry={() => void ordersQuery.refetch()}
      />

      <Link
        href="/"
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary"
      >
        Continue shopping
        <FiArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}
