import Link from "next/link";
import {
  FiAlertCircle,
  FiArrowRight,
  FiPackage,
  FiRefreshCw,
  FiShoppingBag,
} from "react-icons/fi";

export function OrdersLoadingState() {
  return (
    <div className="mt-5 space-y-3" aria-label="Loading orders">
      {[0, 1].map((item) => (
        <div
          key={item}
          className="h-40 animate-pulse rounded-lg border border-border bg-surface"
        />
      ))}
    </div>
  );
}

export function OrdersSignInState() {
  return (
    <div className="container mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <FiPackage className="h-9 w-9 text-muted" aria-hidden="true" />
      <h1 className="mt-4 font-heading text-2xl font-bold">
        Sign in to view your orders
      </h1>
      <p className="mt-2 text-sm text-muted">
        Your order history is available after you sign in.
      </p>
      <Link
        href="/login?redirect=/orders"
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-on-primary"
      >
        Sign in
        <FiArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}

interface OrdersErrorStateProps {
  message: string;
  isFetching: boolean;
  onRetry: () => void;
}

export function OrdersErrorState({
  message,
  isFetching,
  onRetry,
}: OrdersErrorStateProps) {
  return (
    <div
      role="alert"
      className="mt-5 rounded-lg border border-error/30 bg-error/10 p-5"
    >
      <div className="flex items-start gap-3">
        <FiAlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-error"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-semibold text-error">
            Could not load your orders
          </h2>
          <p className="mt-1 text-xs text-error/90">{message}</p>
          <button
            type="button"
            onClick={onRetry}
            disabled={isFetching}
            className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-error/40 px-3 text-xs font-semibold text-error transition-colors hover:bg-error/10 disabled:opacity-50"
          >
            <FiRefreshCw
              className={isFetching ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}

export function OrdersEmptyState() {
  return (
    <div className="mt-5 rounded-lg border border-border bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-raised text-muted">
        <FiShoppingBag className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-bold">No orders yet</h2>
      <p className="mt-1 text-sm text-muted">
        Your grocery orders will appear here after checkout.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary"
      >
        Start shopping
        <FiArrowRight aria-hidden="true" />
      </Link>
    </div>
  );
}
