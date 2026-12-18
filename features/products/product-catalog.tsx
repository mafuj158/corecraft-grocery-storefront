"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiClock, FiShield, FiTruck, FiZap } from "react-icons/fi";
import { CartBar } from "@/components/cart-bar";
import {
  GroceryCategoryKey,
  ProductFilters,
  ProductSortOption,
} from "@/components/product-filters";
import { ProductGrid } from "@/components/product-grid";
import { useCartStore } from "@/features/cart/cart-store";
import { useProductsQuery } from "@/features/products/use-products-query";
import {
  DELIVERY_FEE_BDT,
  FREE_DELIVERY_ABOVE_BDT,
  MIN_ORDER_BDT,
  formatBdt,
} from "@/lib/rules";
import { Product } from "@/lib/types";

function matchesCategoryChip(
  product: Product,
  category: GroceryCategoryKey
): boolean {
  if (category === "all") return true;

  const text = `${product.title} ${product.description}`.toLowerCase();

  switch (category) {
    case "fruits-veg":
      return /(apple|cucumber|pepper|chili|kiwi|lemon|mulberry|onion|potato|strawberry|fruit|vegetable)/.test(
        text
      );
    case "meat-seafood":
      return /(beef|chicken|fish|meat|steak|seafood)/.test(text);
    case "dairy-eggs":
      return /(egg|milk|ice cream|dairy|cheese|butter|yogurt)/.test(text);
    case "pantry":
      return /(oil|honey|rice|protein|flour|spice|sugar|salt|pasta|food)/.test(
        text
      );
    case "beverages-snacks":
      return /(coffee|juice|drink|water|tea|snack|nescafe)/.test(text);
    default:
      return true;
  }
}

export function ProductCatalog() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<GroceryCategoryKey>("all");
  const [sortBy, setSortBy] = useState<ProductSortOption>("featured");

  const { data, isLoading, isFetching, isError, error, refetch } =
    useProductsQuery();

  const cartItems = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const addItem = useCartStore((state) => state.addItem);
  const incrementItem = useCartStore((state) => state.incrementItem);
  const decrementItem = useCartStore((state) => state.decrementItem);

  const quantityByProductId = useMemo(() => {
    if (!hasHydrated) return {} as Record<number, number>;
    const map: Record<number, number> = {};
    for (const item of cartItems) {
      map[item.productId] = item.quantity;
    }
    return map;
  }, [cartItems, hasHydrated]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const filteredProducts = useMemo(() => {
    const source = data?.products ?? [];
    const filtered = source.filter((product) => {
      if (!matchesCategoryChip(product, selectedCategory)) {
        return false;
      }
      if (debouncedQuery) {
        const haystack = `${product.title} ${product.description} ${
          product.brand ?? ""
        }`.toLowerCase();
        if (!haystack.includes(debouncedQuery)) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.priceBdt - b.priceBdt);
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.priceBdt - a.priceBdt);
    }
    return filtered;
  }, [data?.products, debouncedQuery, selectedCategory, sortBy]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || selectedCategory !== "all" || sortBy !== "featured"
  );

  function handleResetFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setSelectedCategory("all");
    setSortBy("featured");
  }

  function handleAdd(product: Product) {
    const quantity = quantityByProductId[product.id] ?? 0;
    if (product.stock <= 0 || quantity >= product.stock) {
      toast.error(`${product.title} is out of stock.`);
      return;
    }

    addItem(product);
    toast.success(`${product.title} added to your cart.`);
  }

  function handleIncrement(product: Product) {
    const quantity = quantityByProductId[product.id] ?? 0;
    if (quantity >= product.stock) {
      toast.error(`Only ${product.stock} ${product.title} available.`);
      return;
    }

    incrementItem(product.id);
  }

  function handleDecrement(product: Product) {
    const quantity = quantityByProductId[product.id] ?? 0;
    decrementItem(product.id);
    if (quantity === 1) {
      toast.success(`${product.title} removed from your cart.`);
    }
  }

  return (
    <div className="container mx-auto space-y-5 px-4 py-5 sm:px-6">
      {/* Compact Value Strip (text-only for fast 3G LCP) */}
      <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              <FiZap className="h-3 w-3" aria-hidden="true" />
              <span>60-Second Dhaka Express</span>
            </div>
            <h1 className="mt-2 font-heading text-xl font-bold tracking-tight text-text sm:text-2xl">
              Fresh groceries delivered across Dhaka
            </h1>
          </div>

          {data?.fromCache && (
            <span className="self-start rounded-md border border-highlight/40 bg-highlight/10 px-3 py-1 text-xs font-medium text-highlight sm:self-center">
              Showing saved catalog; prices and stock may be outdated.
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="price-bdt inline-flex items-center gap-1.5 rounded-md border border-border bg-raised px-2.5 py-1 text-text/90">
            <FiShield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Min order {formatBdt(MIN_ORDER_BDT)}
          </span>
          <span className="price-bdt inline-flex items-center gap-1.5 rounded-md border border-border bg-raised px-2.5 py-1 text-text/90">
            <FiTruck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {formatBdt(DELIVERY_FEE_BDT)} delivery · Free above{" "}
            {formatBdt(FREE_DELIVERY_ABOVE_BDT)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-raised px-2.5 py-1 text-text/90">
            <FiClock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Slots +2h lead · until 10:00 PM
          </span>
        </div>
      </section>

      <ProductFilters
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        resultCount={filteredProducts.length}
        isFetching={isFetching && !isLoading}
      />

      <ProductGrid
        products={filteredProducts}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => void refetch()}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        getQuantity={(productId) => quantityByProductId[productId] ?? 0}
        onAdd={handleAdd}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
      />

      <CartBar />
    </div>
  );
}
