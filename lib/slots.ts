import {
  DHAKA_TIMEZONE,
  FIRST_SLOT_START_HOUR,
  LAST_SLOT_END_HOUR,
  MIN_SLOT_LEAD_HOURS,
  SLOT_CAPACITY,
  SLOT_DAYS_COUNT,
  SLOT_DURATION_HOURS,
} from "@/lib/rules";
import { DeliverySlot } from "@/lib/types";

interface DhakaParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

function getDhakaParts(now: Date): DhakaParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const getPart = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
    hour: getPart("hour"),
    minute: getPart("minute"),
  };
}

function dhakaWallTimeToIso(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute = 0
): string {
  return new Date(
    Date.UTC(year, month - 1, day, hour - 6, minute)
  ).toISOString();
}

function formatHour(hour: number): string {
  const normalizedHour = hour % 12 || 12;
  return `${normalizedHour}:00 ${hour >= 12 ? "PM" : "AM"}`;
}

export function generateDeliverySlots(
  now: Date,
  bookings: Record<string, number>
): DeliverySlot[] {
  const dhaka = getDhakaParts(now);
  const earliestStartTime =
    now.getTime() + MIN_SLOT_LEAD_HOURS * 60 * 60 * 1000;
  const slots: DeliverySlot[] = [];

  for (
    let dayOffset = 0;
    dayOffset < SLOT_DAYS_COUNT;
    dayOffset += 1
  ) {
    const dhakaDate = new Date(
      Date.UTC(dhaka.year, dhaka.month - 1, dhaka.day + dayOffset)
    );
    const year = dhakaDate.getUTCFullYear();
    const month = dhakaDate.getUTCMonth() + 1;
    const day = dhakaDate.getUTCDate();
    const date = `${year}-${String(month).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;

    for (
      let startHour = FIRST_SLOT_START_HOUR;
      startHour + SLOT_DURATION_HOURS <= LAST_SLOT_END_HOUR;
      startHour += SLOT_DURATION_HOURS
    ) {
      const endHour = startHour + SLOT_DURATION_HOURS;
      const startIso = dhakaWallTimeToIso(year, month, day, startHour);
      const endIso = dhakaWallTimeToIso(year, month, day, endHour);

      if (new Date(startIso).getTime() < earliestStartTime) {
        continue;
      }

      const slotId = `${date}_${String(startHour).padStart(2, "0")}-${String(
        endHour
      ).padStart(2, "0")}`;
      const booked = Math.max(0, bookings[slotId] ?? 0);
      const remaining = Math.max(0, SLOT_CAPACITY - booked);

      slots.push({
        id: slotId,
        date,
        dateLabel: dayOffset === 0 ? "Today" : "Tomorrow",
        windowLabel: `${formatHour(startHour)} - ${formatHour(endHour)}`,
        startHour,
        endHour,
        startIso,
        endIso,
        capacity: SLOT_CAPACITY,
        booked,
        remaining,
        isFull: remaining === 0,
      });
    }
  }

  return slots;
}
