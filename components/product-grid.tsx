"use client";

import { FiAlertTriangle, FiRefreshCw, FiSearch } from "react-icons/fi";
import { ProductCard } from "@/components/product-card";
import { ProductSkeletonGrid } from "@/components/product-skeleton-grid";
import { Product } from "@/lib/types";

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  getQuantity?: (productId: number) => number;
  onAdd?: (product: Product) => void;
  onIncrement?: (product: Product) => void;
  onDecrement?: (product: Product) => void;
}

export function ProductGrid({
  products,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  hasActiveFilters,
  onResetFilters,
  getQuantity,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductSkeletonGrid count={8} />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-error/40 bg-surface px-6 py-14 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-error/15 text-error">
          <FiAlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-heading text-base font-bold text-text">
          Could not load groceries
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-muted">
          {errorMessage ||
            "Your mobile connection seems slow or interrupted. Tap retry to fetch fresh items."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={isFetching}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60"
        >
          <FiRefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isFetching ? "Retrying..." : "Retry"}</span>
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-raised text-muted">
          <FiSearch className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-heading text-base font-bold text-text">
          No matching groceries found
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-muted">
          Try a different keyword or switch back to all Dhaka grocery categories.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          quantity={getQuantity ? getQuantity(product.id) : 0}
          isAboveFold={index === 0}
          onAdd={onAdd}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
        />
      ))}
    </div>
  );
}
