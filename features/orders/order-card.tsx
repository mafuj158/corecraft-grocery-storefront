import { FiClock } from "react-icons/fi";
import { DHAKA_TIMEZONE, formatBdt } from "@/lib/rules";
import { OrderRecord } from "@/lib/types";

function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: DHAKA_TIMEZONE,
  }).format(date);
}

function getStatusStyles(status: OrderRecord["status"]): string {
  if (status === "Delivered") {
    return "border-primary/30 bg-primary/10 text-primary";
  }
  if (status === "Packing") {
    return "border-highlight/30 bg-highlight/10 text-highlight";
  }
  if (status === "Out for Delivery") {
    return "border-blue-400/30 bg-blue-400/10 text-blue-300";
  }
  return "border-border bg-raised text-text";
}

interface OrderCardProps {
  order: OrderRecord;
}

export function OrderCard({ order }: OrderCardProps) {
  const itemCount = order.items.reduce(
    (count, item) => count + item.quantity,
    0
  );

  return (
    <article className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] text-muted">Order ID</p>
          <h2 className="mt-0.5 font-heading text-sm font-bold">{order.id}</h2>
          <p className="mt-1 text-xs text-muted">
            {formatOrderDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusStyles(order.status)}`}
          >
            {order.status}
          </span>
          <span className="price-bdt text-lg font-bold text-primary">
            {formatBdt(order.totalBdt)}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-2 border-t border-border pt-3 text-xs sm:grid-cols-2">
        <p className="flex items-start gap-2 text-text">
          <FiClock className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="block text-[10px] text-muted">Delivery slot</span>
            {order.slotLabel}
          </span>
        </p>
        <p className="text-text sm:text-right">
          <span className="block text-[10px] text-muted">Delivery address</span>
          {order.area} · <span className="break-words">{order.address}</span>
        </p>
      </div>

      <div className="mt-3 border-t border-border pt-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
        <ul className="space-y-1.5">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex justify-between gap-3 text-xs"
            >
              <span className="min-w-0 truncate text-muted">
                {item.quantity} × {item.title}
              </span>
              <span className="price-bdt shrink-0 text-text">
                {formatBdt(item.lineTotalBdt)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
