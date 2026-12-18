import Link from "next/link";
import { FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { OrderRecord } from "@/lib/types";

interface ProfileOrderStatsProps {
  orders: OrderRecord[] | undefined;
  isLoading: boolean;
  isFetching: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function ProfileOrderStats({
  orders,
  isLoading,
  isFetching,
  errorMessage,
  onRetry,
}: ProfileOrderStatsProps) {
  const stats = orders
    ? [
        { label: "Total orders", value: orders.length },
        {
          label: "Delivered",
          value: orders.filter((order) => order.status === "Delivered").length,
        },
        {
          label: "In progress",
          value: orders.filter((order) => order.status !== "Delivered").length,
        },
      ]
    : [];

  return (
    <section className="mt-5" aria-label="Order summary">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-bold">Your orders</h2>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          View all
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      {isLoading && !orders && (
        <div
          className="mt-3 grid grid-cols-3 gap-2 sm:gap-3"
          aria-label="Loading order summary"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-lg border border-border bg-surface"
            />
          ))}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-error"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onRetry}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 font-semibold underline disabled:opacity-60"
          >
            <FiRefreshCw
              className={isFetching ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Retry
          </button>
        </div>
      )}

      {orders && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-border bg-surface p-3 sm:p-4"
            >
              <p className="text-[11px] text-muted sm:text-xs">{stat.label}</p>
              <p className="mt-1 font-heading text-xl font-bold text-primary sm:text-2xl">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
