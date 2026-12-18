import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSeedDbState } from "@/lib/dummy-data";
import { DbState, OrderRecord } from "@/lib/types";

const DB_FILE_PATH = path.join(process.cwd(), "data", "db.json");

declare global {
  var __dhakaFreshDb: DbState | undefined;
  var __dhakaFreshDbLoaded: boolean | undefined;
  var __dhakaFreshDbWriteLock: Promise<void> | undefined;
}

export type SaveOrderResult =
  | { status: "saved" | "existing"; order: OrderRecord }
  | { status: "slot-full" };

async function ensureDbLoaded(): Promise<DbState> {
  if (globalThis.__dhakaFreshDb && globalThis.__dhakaFreshDbLoaded) {
    return globalThis.__dhakaFreshDb;
  }

  try {
    const raw = await readFile(DB_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DbState>;
    const seed = createSeedDbState();
    globalThis.__dhakaFreshDb = {
      orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
      slotBookings:
        parsed.slotBookings && typeof parsed.slotBookings === "object"
          ? parsed.slotBookings
          : seed.slotBookings,
      idempotencyIndex:
        parsed.idempotencyIndex && typeof parsed.idempotencyIndex === "object"
          ? parsed.idempotencyIndex
          : seed.idempotencyIndex,
    };
  } catch {
    globalThis.__dhakaFreshDb = createSeedDbState();
  }

  globalThis.__dhakaFreshDbLoaded = true;
  return globalThis.__dhakaFreshDb;
}

async function withOrderWriteLock<T>(work: () => Promise<T>): Promise<T> {
  const previous = globalThis.__dhakaFreshDbWriteLock ?? Promise.resolve();
  let release!: () => void;
  globalThis.__dhakaFreshDbWriteLock = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previous;
  try {
    return await work();
  } finally {
    release();
  }
}

async function persistDbToDisk(state: DbState): Promise<void> {
  try {
    await mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
    await writeFile(DB_FILE_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Ignore filesystem errors on read-only serverless runtimes; in-memory state remains active.
  }
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  const db = await ensureDbLoaded();
  return [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrdersByUserId(userId: number): Promise<OrderRecord[]> {
  const orders = await getAllOrders();
  return orders.filter((order) => order.userId === userId);
}

export async function findOrderByIdempotencyKey(
  idempotencyKey: string
): Promise<OrderRecord | null> {
  if (!idempotencyKey) return null;
  const db = await ensureDbLoaded();
  const existingId = db.idempotencyIndex[idempotencyKey];
  if (!existingId) return null;
  return db.orders.find((order) => order.id === existingId) ?? null;
}

export async function getSlotBookingsMap(): Promise<Record<string, number>> {
  const db = await ensureDbLoaded();
  return { ...db.slotBookings };
}

export async function getSlotBookedCount(slotId: string): Promise<number> {
  const db = await ensureDbLoaded();
  return db.slotBookings[slotId] ?? 0;
}

export async function saveOrderOnce(
  order: OrderRecord,
  slotCapacity: number
): Promise<SaveOrderResult> {
  return withOrderWriteLock(async () => {
    const db = await ensureDbLoaded();
    const existingId = db.idempotencyIndex[order.idempotencyKey];
    if (existingId) {
      const existingOrder = db.orders.find(
        (candidate) => candidate.id === existingId
      );
      if (existingOrder) {
        return { status: "existing", order: existingOrder };
      }
    }

    const booked = db.slotBookings[order.slotId] ?? 0;
    if (booked >= slotCapacity) {
      return { status: "slot-full" };
    }

    db.orders.unshift(order);
    db.slotBookings[order.slotId] = booked + 1;
    db.idempotencyIndex[order.idempotencyKey] = order.id;
    await persistDbToDisk(db);

    return { status: "saved", order };
  });
}

export async function seedSlotBookingsIfEmpty(
  bookings: Record<string, number>
): Promise<void> {
  const db = await ensureDbLoaded();
  let changed = false;
  for (const [slotId, count] of Object.entries(bookings)) {
    if (db.slotBookings[slotId] === undefined) {
      db.slotBookings[slotId] = count;
      changed = true;
    }
  }
  if (changed) {
    await persistDbToDisk(db);
  }
}
