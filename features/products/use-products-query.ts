"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchGroceryProducts } from "@/lib/dummyjson";
import { Product } from "@/lib/types";

const PRODUCTS_CACHE_KEY = "dhakafresh:groceries-cache:v1";

interface CachedCatalogPayload {
  products: Product[];
  cachedAt: number;
}

export interface GroceryCatalogResult {
  products: Product[];
  fromCache: boolean;
  cachedAt: number | null;
}

function readCachedCatalog(): CachedCatalogPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalogPayload;
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedCatalog(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    const payload: CachedCatalogPayload = {
      products,
      cachedAt: Date.now(),
    };
    window.localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function useProductsQuery() {
  return useQuery<GroceryCatalogResult, Error>({
    queryKey: ["groceries"],
    queryFn: async () => {
      try {
        const products = await fetchGroceryProducts();
        writeCachedCatalog(products);
        return {
          products,
          fromCache: false,
          cachedAt: Date.now(),
        };
      } catch (err) {
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          const cached = readCachedCatalog();
          if (cached) {
            return {
              products: cached.products,
              fromCache: true,
              cachedAt: cached.cachedAt,
            };
          }
        }
        throw err instanceof Error
          ? err
          : new Error("Failed to fetch groceries from DummyJSON.");
      }
    },
  });
}
