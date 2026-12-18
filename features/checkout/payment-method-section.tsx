"use client";

import { PaymentMethod } from "@/lib/types";

interface PaymentMethodSectionProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const PAYMENT_OPTIONS: Array<{
  value: PaymentMethod;
  title: string;
  description: string;
}> = [
  {
    value: "cod",
    title: "Cash on delivery",
    description: "Pay when your groceries arrive",
  },
  {
    value: "bkash",
    title: "bKash",
    description: "Pay with bKash",
  },
];

export function PaymentMethodSection({
  value,
  onChange,
}: PaymentMethodSectionProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-base font-bold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">
          4
        </span>
        Payment method
      </h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {PAYMENT_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`flex min-h-[64px] cursor-pointer items-center gap-3 rounded-md border p-3 ${
              value === option.value
                ? "border-primary bg-primary/10"
                : "border-border bg-background"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="accent-primary"
            />
            <span>
              <span className="block text-xs font-semibold">
                {option.title}
              </span>
              <span className="mt-0.5 block text-[11px] text-muted">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
