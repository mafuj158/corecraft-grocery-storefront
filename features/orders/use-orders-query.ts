"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useAuthStore } from "@/features/auth/auth-store";
import { OrderRecord } from "@/lib/types";

interface OrdersResponse {
  orders: OrderRecord[];
}

async function fetchOrders(token: string): Promise<OrderRecord[]> {
  const { data } = await axios.get<OrdersResponse>("/api/orders", {
    timeout: 8000,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data.orders;
}

export function useOrdersQuery() {
  const session = useAuthStore((state) => state.session);
  const hasAuthHydrated = useAuthStore((state) => state.hasHydrated);

  return useQuery({
    queryKey: ["orders", session?.user.id],
    queryFn: () => {
      if (!session?.accessToken) {
        throw new Error("Sign in to load your orders.");
      }
      return fetchOrders(session.accessToken);
    },
    enabled: hasAuthHydrated && Boolean(session?.accessToken),
    staleTime: 60_000,
    networkMode: "always",
    retry: 0,
  });
}
