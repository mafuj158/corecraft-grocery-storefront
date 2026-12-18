import { CouponDefinition } from "@/lib/types";

/** Currency conversion (1 USD = 120 BDT, rounded to nearest integer) */
export const USD_TO_BDT = 120;

/** Cart & delivery fee rules (all amounts in BDT) */
export const MIN_ORDER_BDT = 500;
export const FREE_DELIVERY_ABOVE_BDT = 1500; // Strictly > 1500 is free; exactly 1500 pays fee
export const DELIVERY_FEE_BDT = 50;

/** Delivery slot rules (Asia/Dhaka time, UTC+6) */
export const DHAKA_TIMEZONE = "Asia/Dhaka";
export const MIN_SLOT_LEAD_HOURS = 2;
export const FIRST_SLOT_START_HOUR = 10; // 10:00 AM
export const LAST_SLOT_END_HOUR = 22; // 10:00 PM (no delivery after 10 PM)
export const SLOT_DURATION_HOURS = 2;
export const SLOT_DAYS_COUNT = 2; // Today + Tomorrow
export const SLOT_CAPACITY = 5;

/** Server-side coupon rules */
export const COUPONS: CouponDefinition[] = [
  {
    code: "WELCOME10",
    type: "percent",
    value: 10,
    minSubtotalBdt: 500,
    label: "10% OFF",
    description: "10% off on orders of ৳500 or more",
    active: true,
  },
  {
    code: "FLAT100",
    type: "flat",
    value: 100,
    minSubtotalBdt: 800,
    label: "৳100 OFF",
    description: "Flat ৳100 off on orders of ৳800 or more",
    active: true,
  },
  {
    code: "FREESHIP",
    type: "freeship",
    value: 0,
    minSubtotalBdt: 500,
    label: "FREE DELIVERY",
    description: `Waives the ৳${DELIVERY_FEE_BDT} Dhaka delivery fee`,
    active: true,
  },
  {
    code: "EID2025",
    type: "flat",
    value: 150,
    minSubtotalBdt: 1000,
    label: "EXPIRED",
    description: "Expired seasonal promo (for edge-case testing)",
    active: false,
  },
];

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
