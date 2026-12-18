import { NextRequest, NextResponse } from "next/server";
import { validateCouponForSubtotal } from "@/lib/pricing";
import { CouponValidationResponse } from "@/lib/types";

interface CouponValidationRequest {
  code: string;
  subtotal: number;
}

function isCouponValidationRequest(
  value: unknown
): value is CouponValidationRequest {
  if (typeof value !== "object" || value === null) return false;
  const body = value as Record<string, unknown>;

  return (
    typeof body.code === "string" &&
    typeof body.subtotal === "number" &&
    Number.isFinite(body.subtotal) &&
    body.subtotal >= 0
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { valid: false, reason: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  if (!isCouponValidationRequest(body)) {
    return NextResponse.json(
      {
        valid: false,
        reason: "Provide a coupon code and a non-negative subtotal.",
      },
      { status: 400 }
    );
  }

  const result = validateCouponForSubtotal(body.code, body.subtotal);
  const response: CouponValidationResponse = {
    valid: result.valid,
    code: result.code,
    discount: result.discountBdt,
    freeDelivery: result.freeDelivery,
    reason: result.reason,
  };

  return NextResponse.json(response);
}
