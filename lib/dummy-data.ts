import { COUPONS } from "@/lib/rules";
import { DbState, OrderRecord, Product } from "@/lib/types";

export const DHAKA_AREAS = [
  "Dhanmondi",
  "Gulshan",
  "Banani",
  "Mirpur",
  "Uttara",
  "Mohammadpur",
  "Bashundhara R/A",
  "Motijheel",
] as const;

export const SERVER_COUPONS = COUPONS;

export const SEED_ORDERS: OrderRecord[] = [
  {
    id: "ORD-DH-1042",
    idempotencyKey: "seed-order-1042",
    userId: 1,
    customerName: "Emily Johnson",
    phone: "01711000111",
    area: "Dhanmondi",
    address: "House 18, Road 9/A, Dhanmondi, Dhaka 1209",
    slotId: "2026-12-17_16-18",
    slotLabel: "Yesterday · 4:00 PM – 6:00 PM",
    paymentMethod: "bkash",
    couponCode: "WELCOME10",
    subtotalBdt: 1200,
    discountBdt: 120,
    deliveryFeeBdt: 50,
    totalBdt: 1130,
    status: "Delivered",
    createdAt: "2026-12-17T10:15:00.000Z",
    items: [
      {
        productId: 16,
        title: "Apple",
        thumbnail:
          "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
        quantity: 2,
        unitPriceBdt: 239,
        lineTotalBdt: 478,
      },
      {
        productId: 25,
        title: "Green Bell Pepper",
        thumbnail:
          "https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/thumbnail.webp",
        quantity: 4,
        unitPriceBdt: 155,
        lineTotalBdt: 620,
      },
    ],
  },
];

export function createSeedDbState(): DbState {
  return {
    orders: SEED_ORDERS.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    })),
    slotBookings: {},
    idempotencyIndex: {
      "seed-order-1042": "ORD-DH-1042",
    },
  };
}

/**
 * Lightweight offline/emergency fallback catalog in case DummyJSON is unreachable
 * during a slow-network demo. Normally live DummyJSON groceries are used.
 */
export const FALLBACK_GROCERY_PRODUCTS: Product[] = [
  {
    id: 16,
    title: "Apple",
    description: "Fresh crisp red apples packed for daily family nutrition.",
    category: "groceries",
    priceUsd: 1.99,
    priceBdt: 239,
    stock: 91,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
    ],
    rating: 4.19,
  },
  {
    id: 17,
    title: "Beef Steak",
    description: "Fresh cut tender beef steak ready for grilling or curry.",
    category: "groceries",
    priceUsd: 12.99,
    priceBdt: 1559,
    stock: 86,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/beef-steak/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp",
    ],
    rating: 4.47,
  },
  {
    id: 21,
    title: "Cucumber",
    description: "Crisp green cucumbers sourced fresh for salads and snacks.",
    category: "groceries",
    priceUsd: 1.49,
    priceBdt: 179,
    stock: 84,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/cucumber/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/cucumber/1.webp",
    ],
    rating: 4.07,
  },
  {
    id: 23,
    title: "Eggs",
    description: "Farm-fresh eggs packed securely for Dhaka doorstep delivery.",
    category: "groceries",
    priceUsd: 2.99,
    priceBdt: 359,
    stock: 9,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/eggs/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp",
    ],
    rating: 2.53,
  },
  {
    id: 27,
    title: "Honey Jar",
    description: "Pure golden honey jar for breakfast, tea, and home remedies.",
    category: "groceries",
    priceUsd: 6.99,
    priceBdt: 839,
    stock: 34,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/honey-jar/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
    ],
    rating: 3.97,
  },
  {
    id: 32,
    title: "Milk",
    description: "Nutritious fresh milk carton for daily tea, coffee, and meals.",
    category: "groceries",
    priceUsd: 3.49,
    priceBdt: 419,
    stock: 27,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/milk/1.webp",
    ],
    rating: 3.61,
  },
];
