"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiClipboard,
  FiMapPin,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
} from "react-icons/fi";
import { OfflineBanner } from "@/components/offline-banner";
import { useAuthStore } from "@/features/auth/auth-store";
import { selectTotalItemCount, useCartStore } from "@/features/cart/cart-store";

export function SiteHeader() {
  const pathname = usePathname();
  const items = useCartStore((state) => state.items);
  const cartHydrated = useCartStore((state) => state.hasHydrated);
  const session = useAuthStore((state) => state.session);
  const authHydrated = useAuthStore((state) => state.hasHydrated);

  const cartItemCount = cartHydrated ? selectTotalItemCount(items) : 0;
  const isSignedIn = authHydrated && Boolean(session);
  const userName = authHydrated && session ? session.user.firstName : null;
  const accountHref = isSignedIn ? "/profile" : "/login";

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    return `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
      active
        ? "bg-raised text-primary border border-primary/40"
        : "text-text/85 hover:bg-raised hover:text-text border border-transparent"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-md py-1"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
            <FiShoppingBag className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block truncate font-heading text-base font-bold tracking-tight text-text">
              DhakaFresh
            </span>
            <span className="hidden items-center gap-1 text-[11px] text-muted sm:inline-flex">
              <FiMapPin className="h-3 w-3 text-primary" aria-hidden="true" />
              Dhaka Express
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-1.5">
          <Link href="/orders" className={navLinkClass("/orders")}>
            <FiClipboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Orders</span>
          </Link>

          <Link href={accountHref} className={navLinkClass(accountHref)}>
            <FiUser className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[72px] truncate sm:max-w-[110px]">
              {userName || "Login"}
            </span>
          </Link>

          <Link
            href="/checkout"
            aria-label={`Checkout cart (${cartItemCount} items)`}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
              pathname === "/checkout"
                ? "bg-primary-hover text-on-primary"
                : "bg-primary text-on-primary hover:bg-primary-hover"
            }`}
          >
            <FiShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="price-bdt inline-flex min-w-[1.25rem] items-center justify-center rounded bg-on-primary/20 px-1.5 py-0.5 text-[11px] font-bold">
              {cartItemCount}
            </span>
          </Link>
        </nav>
      </div>

      <OfflineBanner />
    </header>
  );
}
