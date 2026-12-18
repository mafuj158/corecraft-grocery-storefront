"use client";

import { FiSearch, FiX } from "react-icons/fi";

export type GroceryCategoryKey =
  | "all"
  | "fruits-veg"
  | "meat-seafood"
  | "dairy-eggs"
  | "pantry"
  | "beverages-snacks";

export type ProductSortOption = "featured" | "price-asc" | "price-desc";

export const GROCERY_CHIPS: ReadonlyArray<{
  key: GroceryCategoryKey;
  label: string;
}> = [
  { key: "all", label: "All" },
  { key: "fruits-veg", label: "Fruits & Veg" },
  { key: "meat-seafood", label: "Meat & Seafood" },
  { key: "dairy-eggs", label: "Dairy & Eggs" },
  { key: "pantry", label: "Pantry & Cooking" },
  { key: "beverages-snacks", label: "Beverages & Snacks" },
];

interface ProductFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  selectedCategory: GroceryCategoryKey;
  onSelectCategory: (category: GroceryCategoryKey) => void;
  sortBy: ProductSortOption;
  onSortChange: (sort: ProductSortOption) => void;
  resultCount: number;
  isFetching?: boolean;
}

export function ProductFilters({
  searchValue,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  resultCount,
  isFetching = false,
}: ProductFiltersProps) {
  return (
    <section
      aria-label="Search and filter groceries"
      className="sticky top-14 z-30 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <FiSearch
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="grocery-search" className="sr-only">
            Search groceries
          </label>
          <input
            id="grocery-search"
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search milk, eggs, beef, apples..."
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-9 text-sm text-text placeholder:text-muted transition-colors focus:border-primary focus:outline-none"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted transition-colors hover:bg-raised hover:text-text"
            >
              <FiX className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort & Live Count */}
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="price-bdt text-xs text-muted">
            {resultCount} {resultCount === 1 ? "item" : "items"}
            {isFetching ? " · updating…" : ""}
          </span>

          <label htmlFor="grocery-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="grocery-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as ProductSortOption)}
            className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-text transition-colors focus:border-primary focus:outline-none sm:text-sm"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Horizontal Scrollable Category Chips */}
      <div
        role="tablist"
        aria-label="Grocery sub-categories"
        className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {GROCERY_CHIPS.map((chip) => {
          const active = selectedCategory === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(chip.key)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-primary bg-primary text-on-primary font-semibold"
                  : "border-border bg-surface text-text/85 hover:border-primary/50 hover:bg-raised"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
