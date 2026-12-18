"use client";

import { FiMapPin } from "react-icons/fi";
import {
  SavedDeliveryDetails,
} from "@/features/auth/auth-store";
import { DHAKA_AREAS } from "@/lib/dummy-data";

interface DeliveryAddressSectionProps {
  details: SavedDeliveryDetails;
  onChange: (patch: Partial<SavedDeliveryDetails>) => void;
}

export function DeliveryAddressSection({
  details,
  onChange,
}: DeliveryAddressSectionProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-base font-bold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">
          2
        </span>
        Delivery address
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-muted">
          Phone number
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            required
            value={details.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
            placeholder="01XXXXXXXXX"
            className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </label>
        <label className="text-xs font-medium text-muted">
          Area
          <select
            name="area"
            value={details.area}
            onChange={(event) => onChange({ area: event.target.value })}
            className="mt-1.5 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-text focus:border-primary focus:outline-none"
          >
            {DHAKA_AREAS.map((dhakaArea) => (
              <option key={dhakaArea} value={dhakaArea}>
                {dhakaArea}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted sm:col-span-2">
          House, road and delivery instructions
          <textarea
            name="address"
            autoComplete="street-address"
            required
            rows={3}
            value={details.address}
            onChange={(event) => onChange({ address: event.target.value })}
            placeholder="House number, road, block and nearby landmark"
            className="mt-1.5 w-full resize-y rounded-md border border-border bg-background px-3 py-2.5 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </label>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <FiMapPin aria-hidden="true" />
        Your details are saved on this device for your next order.
      </p>
    </section>
  );
}
