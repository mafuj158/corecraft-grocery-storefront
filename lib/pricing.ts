import {
  COUPONS,
  DELIVERY_FEE_BDT,
  FREE_DELIVERY_ABOVE_BDT,
  MIN_ORDER_BDT,
} from "@/lib/rules";
import { CouponDefinition } from "@/lib/types";

export interface PricedLineItem {
  unitPriceBdt: number;
  quantity: number;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  coupon: CouponDefinition | null;
  discountBdt: number;
  freeDelivery: boolean;
  dropsBelowMinOrder: boolean;
  reason: string | null;
}

export interface PricingSummary {
  subtotalBdt: number;
  discountBdt: number;
  discountedSubtotalBdt: number;
  meetsMinOrder: boolean;
  amountToMinOrderBdt: number;
  qualifiesFreeDelivery: boolean;
  amountToFreeDeliveryBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  appliedCoupon: CouponDefinition | null;
  couponError: string | null;
}

export function calculateCouponDiscount(
  coupon: CouponDefinition,
  subtotalBdt: number
): number {
  if (subtotalBdt <= 0) return 0;
  if (coupon.type === "percent") {
    return Math.round((subtotalBdt * coupon.value) / 100);
  }
  if (coupon.type === "flat") {
    return Math.min(subtotalBdt, coupon.value);
  }
  return 0;
}

/**
 * Evaluates a coupon against the pre-discount subtotal and enforces
 * both the coupon's own minimum and the store-wide ৳500 post-discount minimum.
 */
export function validateCouponForSubtotal(
  rawCode: string,
  subtotalBdt: number
): CouponValidationResult {
  const code = rawCode.trim().toUpperCase();

  if (!code) {
    return {
      valid: false,
      code: "",
      coupon: null,
      discountBdt: 0,
      freeDelivery: false,
      dropsBelowMinOrder: false,
      reason: "Enter a coupon code.",
    };
  }

  const coupon = COUPONS.find((entry) => entry.code === code) ?? null;

  if (!coupon) {
    return {
      valid: false,
      code,
      coupon: null,
      discountBdt: 0,
      freeDelivery: false,
      dropsBelowMinOrder: false,
      reason: `Coupon "${code}" is not valid.`,
    };
  }

  if (!coupon.active) {
    return {
      valid: false,
      code,
      coupon: null,
      discountBdt: 0,
      freeDelivery: false,
      dropsBelowMinOrder: false,
      reason: `Coupon "${code}" has expired.`,
    };
  }

  if (subtotalBdt < coupon.minSubtotalBdt) {
    const gap = coupon.minSubtotalBdt - subtotalBdt;
    return {
      valid: false,
      code,
      coupon: null,
      discountBdt: 0,
      freeDelivery: false,
      dropsBelowMinOrder: false,
      reason: `Add ৳${gap} more to use ${coupon.code} (minimum subtotal ৳${coupon.minSubtotalBdt}).`,
    };
  }

  const discountBdt = calculateCouponDiscount(coupon, subtotalBdt);
  const discountedSubtotal = Math.max(0, subtotalBdt - discountBdt);

  if (discountedSubtotal < MIN_ORDER_BDT) {
    return {
      valid: false,
      code,
      coupon: null,
      discountBdt: 0,
      freeDelivery: false,
      dropsBelowMinOrder: true,
      reason: `${coupon.code} drops your payable subtotal to ৳${discountedSubtotal}, which is below the ৳${MIN_ORDER_BDT} minimum order.`,
    };
  }

  return {
    valid: true,
    code,
    coupon,
    discountBdt,
    freeDelivery: coupon.type === "freeship",
    dropsBelowMinOrder: false,
    reason: null,
  };
}

/**
 * Shared pricing engine used by both client UI and POST /api/orders.
 * Order of operations:
 * 1) subtotal -> 2) coupon discount -> 3) min order check -> 4) delivery fee -> 5) total
 */
export function computeTotals(
  items: PricedLineItem[],
  couponCode?: string | null
): PricingSummary {
  const subtotalBdt = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPriceBdt) * Math.max(0, item.quantity),
    0
  );

  let appliedCoupon: CouponDefinition | null = null;
  let discountBdt = 0;
  let freeShipByCoupon = false;
  let couponError: string | null = null;

  if (couponCode && couponCode.trim()) {
    const check = validateCouponForSubtotal(couponCode, subtotalBdt);
    if (check.valid && check.coupon) {
      appliedCoupon = check.coupon;
      discountBdt = check.discountBdt;
      freeShipByCoupon = check.freeDelivery;
    } else {
      couponError = check.reason;
    }
  }

  const discountedSubtotalBdt = Math.max(0, subtotalBdt - discountBdt);
  const meetsMinOrder = discountedSubtotalBdt >= MIN_ORDER_BDT;
  const amountToMinOrderBdt = Math.max(0, MIN_ORDER_BDT - discountedSubtotalBdt);

  const qualifiesFreeDelivery =
    discountedSubtotalBdt > FREE_DELIVERY_ABOVE_BDT || freeShipByCoupon;

  const deliveryFeeBdt =
    subtotalBdt === 0 ? 0 : qualifiesFreeDelivery ? 0 : DELIVERY_FEE_BDT;

  const amountToFreeDeliveryBdt =
    discountedSubtotalBdt > FREE_DELIVERY_ABOVE_BDT
      ? 0
      : FREE_DELIVERY_ABOVE_BDT + 1 - discountedSubtotalBdt;

  const totalBdt = discountedSubtotalBdt + deliveryFeeBdt;

  return {
    subtotalBdt,
    discountBdt,
    discountedSubtotalBdt,
    meetsMinOrder,
    amountToMinOrderBdt,
    qualifiesFreeDelivery,
    amountToFreeDeliveryBdt,
    deliveryFeeBdt,
    totalBdt,
    appliedCoupon,
    couponError,
  };
}
