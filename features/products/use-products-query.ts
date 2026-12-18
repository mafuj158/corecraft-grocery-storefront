"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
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

function getCatalogError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return new Error(
        "The grocery catalog request timed out. Check your connection and retry."
      );
    }
    if (!error.response) {
      return new Error(
        "Could not reach the grocery catalog. Check your connection and retry."
      );
    }
    return new Error("The grocery catalog is temporarily unavailable. Please retry.");
  }

  return error instanceof Error
    ? error
    : new Error("Failed to load groceries. Please retry.");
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
        const cached = readCachedCatalog();
        if (cached) {
          return {
            products: cached.products,
            fromCache: true,
            cachedAt: cached.cachedAt,
          };
        }
        throw getCatalogError(err);
      }
    },
    networkMode: "always",
    retry: 1,
    staleTime: (query) =>
      query.state.data?.fromCache ? 0 : 5 * 60 * 1000,
  });
}
