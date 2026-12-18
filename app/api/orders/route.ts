import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import {
  findOrderByIdempotencyKey,
  getOrdersByUserId,
  getSlotBookingsMap,
  saveOrderOnce,
} from "@/lib/db";
import { DHAKA_AREAS } from "@/lib/dummy-data";
import {
  fetchProductsByIds,
  verifyDummyJsonToken,
} from "@/lib/dummyjson";
import { computeTotals } from "@/lib/pricing";
import {
  MIN_ORDER_BDT,
  SLOT_CAPACITY,
} from "@/lib/rules";
import { generateDeliverySlots } from "@/lib/slots";
import {
  AuthUser,
  OrderItem,
  OrderRecord,
  PaymentMethod,
} from "@/lib/types";

interface RequestedItem {
  productId: number;
  quantity: number;
}

interface CreateOrderRequest {
  items: RequestedItem[];
  slotId: string;
  phone: string;
  area: (typeof DHAKA_AREAS)[number];
  address: string;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDhakaArea(value: string): value is CreateOrderRequest["area"] {
  return DHAKA_AREAS.some((area) => area === value);
}

function parseCreateOrderRequest(
  value: unknown
): { request: CreateOrderRequest } | { error: string } {
  if (!isRecord(value)) {
    return { error: "Request body must be a JSON object." };
  }

  if (!Array.isArray(value.items) || value.items.length === 0) {
    return { error: "Your cart is empty." };
  }
  if (value.items.length > 50) {
    return { error: "An order can contain at most 50 product lines." };
  }

  const quantitiesByProduct = new Map<number, number>();
  for (const rawItem of value.items) {
    if (
      !isRecord(rawItem) ||
      !Number.isSafeInteger(rawItem.productId) ||
      Number(rawItem.productId) <= 0 ||
      !Number.isSafeInteger(rawItem.quantity) ||
      Number(rawItem.quantity) <= 0
    ) {
      return { error: "Each item needs a positive product ID and quantity." };
    }

    const productId = Number(rawItem.productId);
    const quantity =
      (quantitiesByProduct.get(productId) ?? 0) + Number(rawItem.quantity);
    if (!Number.isSafeInteger(quantity)) {
      return { error: "Product quantity is too large." };
    }
    quantitiesByProduct.set(productId, quantity);
  }

  if (
    typeof value.slotId !== "string" ||
    !value.slotId.trim() ||
    value.slotId.length > 100
  ) {
    return { error: "Please select a valid delivery slot." };
  }
  if (typeof value.phone !== "string" || !value.phone.trim()) {
    return { error: "A phone number is required." };
  }
  if (typeof value.area !== "string" || !isDhakaArea(value.area)) {
    return { error: "Select a valid Dhaka delivery area." };
  }
  if (
    typeof value.address !== "string" ||
    !value.address.trim() ||
    value.address.length > 1000
  ) {
    return { error: "A valid delivery address is required." };
  }
  if (value.paymentMethod !== "cod" && value.paymentMethod !== "bkash") {
    return { error: "Select a supported payment method." };
  }
  if (
    value.couponCode !== undefined &&
    value.couponCode !== null &&
    typeof value.couponCode !== "string"
  ) {
    return { error: "Coupon code must be a string." };
  }

  return {
    request: {
      items: Array.from(quantitiesByProduct, ([productId, quantity]) => ({
        productId,
        quantity,
      })),
      slotId: value.slotId.trim(),
      phone: value.phone.trim(),
      area: value.area,
      address: value.address.trim(),
      paymentMethod: value.paymentMethod,
      couponCode:
        typeof value.couponCode === "string" && value.couponCode.trim()
          ? value.couponCode.trim()
          : null,
    },
  };
}

function getAccessToken(request: NextRequest): string | null {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    const token = authorization.slice(7).trim();
    if (token) return token;
  }

  return request.cookies.get("dhakafresh_token")?.value?.trim() || null;
}

async function getAuthenticatedUser(
  request: NextRequest
): Promise<{ user: AuthUser } | { response: NextResponse }> {
  const token = getAccessToken(request);
  if (!token) {
    return {
      response: NextResponse.json(
        { message: "Please sign in to continue." },
        { status: 401 }
      ),
    };
  }

  try {
    return { user: await verifyDummyJsonToken(token) };
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      (error.response?.status === 401 || error.response?.status === 403)
    ) {
      return {
        response: NextResponse.json(
          { message: "Your session expired. Please sign in again." },
          { status: 401 }
        ),
      };
    }

    return {
      response: NextResponse.json(
        { message: "Could not verify your session. Please retry shortly." },
        { status: 503 }
      ),
    };
  }
}

function getProductLookupError(error: unknown): NextResponse {
  if (axios.isAxiosError(error) && error.response?.status === 404) {
    return NextResponse.json(
      { message: "One or more products are no longer available." },
      { status: 422 }
    );
  }

  return NextResponse.json(
    { message: "Could not verify current product prices. Please retry shortly." },
    { status: 503 }
  );
}

export async function GET(request: NextRequest) {
  const authentication = await getAuthenticatedUser(request);
  if ("response" in authentication) return authentication.response;

  const orders = await getOrdersByUserId(authentication.user.id);
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  const authentication = await getAuthenticatedUser(request);
  if ("response" in authentication) return authentication.response;

  const idempotencyKey = request.headers.get("idempotency-key")?.trim();
  if (!idempotencyKey || idempotencyKey.length > 200) {
    return NextResponse.json(
      { message: "A valid Idempotency-Key header is required." },
      { status: 400 }
    );
  }

  const existingOrder = await findOrderByIdempotencyKey(idempotencyKey);
  if (existingOrder) {
    if (existingOrder.userId !== authentication.user.id) {
      return NextResponse.json(
        { message: "This Idempotency-Key has already been used." },
        { status: 409 }
      );
    }
    return NextResponse.json(existingOrder);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = parseCreateOrderRequest(rawBody);
  if ("error" in parsed) {
    return NextResponse.json({ message: parsed.error }, { status: 400 });
  }
  const orderRequest = parsed.request;

  let products;
  try {
    products = await fetchProductsByIds(
      orderRequest.items.map((item) => item.productId)
    );
  } catch (error) {
    return getProductLookupError(error);
  }

  const pricedItems: Array<{ unitPriceBdt: number; quantity: number }> = [];
  const orderItems: OrderItem[] = [];

  for (const item of orderRequest.items) {
    const product = products[item.productId];
    if (!product || product.category !== "groceries") {
      return NextResponse.json(
        { message: `Product ${item.productId} is no longer available.` },
        { status: 422 }
      );
    }
    if (item.quantity > product.stock) {
      return NextResponse.json(
        {
          message: `Only ${product.stock} units of ${product.title} are available.`,
        },
        { status: 422 }
      );
    }

    pricedItems.push({
      unitPriceBdt: product.priceBdt,
      quantity: item.quantity,
    });
    orderItems.push({
      productId: product.id,
      title: product.title,
      thumbnail: product.thumbnail,
      quantity: item.quantity,
      unitPriceBdt: product.priceBdt,
      lineTotalBdt: product.priceBdt * item.quantity,
    });
  }

  const totals = computeTotals(pricedItems, orderRequest.couponCode);
  if (orderRequest.couponCode && totals.couponError) {
    return NextResponse.json(
      { message: totals.couponError },
      { status: 400 }
    );
  }
  if (!totals.meetsMinOrder) {
    return NextResponse.json(
      {
        message: `Minimum order is ৳${MIN_ORDER_BDT}. Add ৳${totals.amountToMinOrderBdt} more.`,
      },
      { status: 422 }
    );
  }

  const bookings = await getSlotBookingsMap();
  const slot = generateDeliverySlots(new Date(), bookings).find(
    (candidate) => candidate.id === orderRequest.slotId
  );
  if (!slot) {
    return NextResponse.json(
      { message: "That delivery slot has expired or is no longer valid." },
      { status: 409 }
    );
  }
  if (slot.isFull) {
    return NextResponse.json(
      { message: "That delivery slot is full. Please choose another one." },
      { status: 409 }
    );
  }

  const order: OrderRecord = {
    id: `ORD-DH-${randomUUID().slice(0, 8).toUpperCase()}`,
    idempotencyKey,
    userId: authentication.user.id,
    customerName: `${authentication.user.firstName} ${authentication.user.lastName}`.trim(),
    phone: orderRequest.phone,
    area: orderRequest.area,
    address: orderRequest.address,
    slotId: slot.id,
    slotLabel: `${slot.dateLabel} · ${slot.windowLabel}`,
    paymentMethod: orderRequest.paymentMethod,
    couponCode: totals.appliedCoupon?.code ?? null,
    subtotalBdt: totals.subtotalBdt,
    discountBdt: totals.discountBdt,
    deliveryFeeBdt: totals.deliveryFeeBdt,
    totalBdt: totals.totalBdt,
    status: "Confirmed",
    createdAt: new Date().toISOString(),
    items: orderItems,
  };

  const saveResult = await saveOrderOnce(order, SLOT_CAPACITY);
  if (saveResult.status === "slot-full") {
    return NextResponse.json(
      { message: "That delivery slot just filled up. Please choose another one." },
      { status: 409 }
    );
  }
  if (saveResult.order.userId !== authentication.user.id) {
    return NextResponse.json(
      { message: "This Idempotency-Key has already been used." },
      { status: 409 }
    );
  }

  return NextResponse.json(
    saveResult.order,
    { status: saveResult.status === "saved" ? 201 : 200 }
  );
}
