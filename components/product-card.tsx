"use client";

import Image from "next/image";
import { FiMinus, FiPlus, FiStar } from "react-icons/fi";
import { formatBdt } from "@/lib/rules";
import { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  quantity?: number;
  isAboveFold?: boolean;
  onAdd?: (product: Product) => void;
  onIncrement?: (product: Product) => void;
  onDecrement?: (product: Product) => void;
}

export function ProductCard({
  product,
  quantity = 0,
  isAboveFold = false,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isAtMaxStock = quantity >= product.stock;

  return (
    <article className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-3 transition-colors hover:border-primary/40">
      <div>
        {/* Fixed aspect container prevents layout shift (CLS) on slow mobile */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-raised">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            loading={isAboveFold ? "eager" : "lazy"}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-2 transition-transform duration-200 group-hover:scale-[1.03]"
          />

          {isOutOfStock && (
            <span className="absolute inset-0 flex items-center justify-center bg-background/75 text-xs font-semibold text-error">
              Out of Stock
            </span>
          )}

          {isLowStock && (
            <span className="price-bdt absolute left-2 top-2 rounded border border-highlight/40 bg-background/85 px-2 py-0.5 text-[10px] font-semibold text-highlight">
              Only {product.stock} left
            </span>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 min-h-[2.5rem] font-heading text-sm font-semibold leading-snug text-text sm:text-base">
          {product.title}
        </h3>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <FiStar className="h-3 w-3 text-highlight" aria-hidden="true" />
            <span className="price-bdt">{product.rating.toFixed(1)}</span>
          </span>
          <span className="price-bdt">
            {isOutOfStock ? "Unavailable" : `${product.stock} in stock`}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-border/70">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <span className="price-bdt font-heading text-base font-bold text-primary sm:text-lg">
            {formatBdt(product.priceBdt)}
          </span>
        </div>

        {quantity > 0 ? (
          <div className="flex min-h-[40px] items-center justify-between rounded-md border border-primary/40 bg-raised px-1.5">
            <button
              type="button"
              onClick={() => onDecrement?.(product)}
              aria-label={`Decrease quantity of ${product.title}`}
              className="flex h-8 w-8 items-center justify-center rounded text-text transition-colors hover:bg-surface hover:text-primary"
            >
              <FiMinus className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              aria-label={`Quantity in cart: ${quantity}`}
              className="price-bdt text-sm font-bold text-text"
            >
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => onIncrement?.(product)}
              aria-disabled={isAtMaxStock}
              aria-label={`Increase quantity of ${product.title}`}
              title={isAtMaxStock ? `Max stock (${product.stock}) reached` : undefined}
              className={`flex h-8 w-8 items-center justify-center rounded text-text transition-colors ${
                isAtMaxStock
                  ? "cursor-not-allowed opacity-40"
                  : "hover:bg-surface hover:text-primary"
              }`}
            >
              <FiPlus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAdd?.(product)}
            className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-raised disabled:text-muted"
          >
            <FiPlus className="h-4 w-4" aria-hidden="true" />
            <span>{isOutOfStock ? "Out of Stock" : "Add"}</span>
          </button>
        )}
      </div>
    </article>
  );
}
