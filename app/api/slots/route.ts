import { NextResponse } from "next/server";
import { getSlotBookingsMap } from "@/lib/db";
import { generateDeliverySlots } from "@/lib/slots";

export async function GET() {
  const bookings = await getSlotBookingsMap();
  const slots = generateDeliverySlots(new Date(), bookings);

  return NextResponse.json({ slots });
}
