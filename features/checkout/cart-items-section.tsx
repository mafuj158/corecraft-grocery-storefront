"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { CartItem } from "@/lib/types";
import { formatBdt } from "@/lib/rules";

interface CartItemsSectionProps {
  items: CartItem[];
  onIncrement: (item: CartItem) => void;
  onDecrement: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
}

export function CartItemsSection({
  items,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemsSectionProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-heading text-base font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">
            1
          </span>
          Your items
        </h2>
        <Link
          href="/"
          className="text-xs font-medium text-primary hover:underline"
        >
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
              <h3 className="line-clamp-2 text-sm font-semibold">
                {item.title}
              </h3>
              <p className="price-bdt mt-1 text-xs text-primary">
                {formatBdt(item.priceBdt)} each
              </p>
              <div className="mt-2 flex w-fit items-center gap-3 rounded-md border border-border bg-background px-1">
                <button
                  type="button"
                  aria-label={`Decrease ${item.title} quantity`}
                  onClick={() => onDecrement(item)}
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
                  onClick={() => onIncrement(item)}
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
                onClick={() => onRemove(item)}
                className="p-1 text-muted transition-colors hover:text-error"
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
