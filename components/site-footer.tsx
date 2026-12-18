import Link from "next/link";
import { FiClock, FiTruck } from "react-icons/fi";
import {
  DELIVERY_FEE_BDT,
  FREE_DELIVERY_ABOVE_BDT,
  MIN_ORDER_BDT,
  formatBdt,
} from "@/lib/rules";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface pt-6 pb-24 text-xs text-muted sm:pb-10">
      <div className="container mx-auto flex flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1.5">
          <p className="font-heading text-sm font-semibold text-text">
            DhakaFresh Grocery
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="price-bdt inline-flex items-center gap-1.5">
              <FiTruck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Min {formatBdt(MIN_ORDER_BDT)} · Delivery {formatBdt(DELIVERY_FEE_BDT)} (Free above{" "}
              {formatBdt(FREE_DELIVERY_ABOVE_BDT)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiClock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Slots: +2h lead time, until 10:00 PM (Asia/Dhaka)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <Link href="/" className="transition-colors hover:text-primary">
            Storefront
          </Link>
          <Link href="/checkout" className="transition-colors hover:text-primary">
            Checkout
          </Link>
          <Link href="/orders" className="transition-colors hover:text-primary">
            My Orders
          </Link>
          <Link href="/login" className="transition-colors hover:text-primary">
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
