"use client";

import {
  FiAlertCircle,
  FiCheck,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";
import { DeliverySlot } from "@/lib/types";

interface DeliverySlotSectionProps {
  slots: DeliverySlot[] | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  selectedSlotId: string;
  onSelect: (slotId: string) => void;
  onRetry: () => void;
}

export function DeliverySlotSection({
  slots,
  isLoading,
  isFetching,
  isError,
  selectedSlotId,
  onSelect,
  onRetry,
}: DeliverySlotSectionProps) {
  const selectableSlots = slots?.filter((slot) => !slot.isFull) ?? [];

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-base font-bold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">
          3
        </span>
        Delivery time
      </h2>
      <p className="mt-1 text-xs text-muted">
        Choose a 2-hour window. Available from 2 hours from now.
      </p>
      {isLoading && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((slot) => (
            <div
              key={slot}
              className="h-16 animate-pulse rounded-md bg-raised"
            />
          ))}
        </div>
      )}
      {isError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-error/30 bg-error/10 p-3 text-xs text-error">
          <span className="flex items-center gap-2">
            <FiAlertCircle aria-hidden="true" />
            Could not load delivery slots.
          </span>
          <button
            type="button"
            onClick={onRetry}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center gap-1 font-semibold underline disabled:opacity-60"
          >
            <FiRefreshCw
              className={isFetching ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Retry
          </button>
        </div>
      )}
      {slots && selectableSlots.length === 0 && (
        <p className="mt-4 rounded-md border border-highlight/30 bg-highlight/10 p-3 text-xs text-highlight">
          No delivery slots are currently available. Please check again shortly.
        </p>
      )}
      {slots && selectableSlots.length > 0 && (
        <div className="mt-4 space-y-4">
          {(["Today", "Tomorrow"] as const).map((dateLabel) => {
            const daySlots = slots.filter(
              (slot) => slot.dateLabel === dateLabel
            );
            if (daySlots.length === 0) return null;

            return (
              <div key={dateLabel}>
                <p className="mb-2 text-xs font-semibold text-text">
                  {dateLabel}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {daySlots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={slot.isFull}
                      aria-pressed={selectedSlotId === slot.id}
                      onClick={() => onSelect(slot.id)}
                      className={`min-h-[58px] rounded-md border px-2.5 py-2 text-left transition-colors ${
                        selectedSlotId === slot.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-text hover:border-primary/50"
                      } disabled:cursor-not-allowed disabled:opacity-45`}
                    >
                      <span className="flex items-center justify-between gap-1 text-xs font-semibold">
                        <span>{slot.windowLabel}</span>
                        {selectedSlotId === slot.id && (
                          <FiCheck aria-hidden="true" />
                        )}
                      </span>
                      <span className="mt-1 block text-[10px] text-muted">
                        {slot.isFull ? "Full" : `${slot.remaining} slots left`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
        <FiClock aria-hidden="true" />
        Delivery windows run until 10:00 PM (Dhaka time).
      </p>
    </section>
  );
}
