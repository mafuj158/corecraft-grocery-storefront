import axios from "axios";
import { USD_TO_BDT } from "@/lib/rules";
import { AuthSession, AuthUser, Product } from "@/lib/types";

export const DEFAULT_USD_TO_BDT = USD_TO_BDT;

const PRODUCT_SELECT_FIELDS =
  "id,title,description,category,price,stock,thumbnail,images,rating,brand";

export const dummyJsonClient = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

interface RawDummyProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  thumbnail: string;
  images?: string[];
  rating?: number;
  brand?: string;
}

interface RawDummyProductsResponse {
  products: RawDummyProduct[];
  total: number;
}

interface RawDummyLoginResponse extends AuthUser {
  accessToken: string;
  refreshToken?: string;
}

export function convertUsdToBdt(
  usdPrice: number,
  rate = DEFAULT_USD_TO_BDT
): number {
  return Math.round(usdPrice * rate);
}

export function mapDummyProduct(
  raw: RawDummyProduct,
  rate = DEFAULT_USD_TO_BDT
): Product {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    category: raw.category,
    priceUsd: raw.price,
    priceBdt: convertUsdToBdt(raw.price, rate),
    stock: raw.stock,
    thumbnail: raw.thumbnail,
    images: raw.images && raw.images.length > 0 ? raw.images : [raw.thumbnail],
    rating: raw.rating ?? 4.0,
    brand: raw.brand,
  };
}

/**
 * Fetches grocery products from DummyJSON with minimal field projection
 * to keep mobile payloads small on slow Dhaka networks.
 */
export async function fetchGroceryProducts(
  rate = DEFAULT_USD_TO_BDT
): Promise<Product[]> {
  const { data } = await dummyJsonClient.get<RawDummyProductsResponse>(
    "/products/category/groceries",
    {
      params: {
        limit: 50,
        select: PRODUCT_SELECT_FIELDS,
      },
    }
  );
  return data.products.map((item) => mapDummyProduct(item, rate));
}

export async function fetchProductById(
  productId: number,
  rate = DEFAULT_USD_TO_BDT
): Promise<Product> {
  const { data } = await dummyJsonClient.get<RawDummyProduct>(
    `/products/${productId}`,
    {
      params: {
        select: PRODUCT_SELECT_FIELDS,
      },
    }
  );
  return mapDummyProduct(data, rate);
}

export async function fetchProductsByIds(
  productIds: number[],
  rate = DEFAULT_USD_TO_BDT
): Promise<Record<number, Product>> {
  const uniqueIds = Array.from(new Set(productIds));
  const results = await Promise.all(
    uniqueIds.map((id) => fetchProductById(id, rate))
  );
  const byId: Record<number, Product> = {};
  for (const product of results) {
    byId[product.id] = product;
  }
  return byId;
}

export async function loginWithDummyJson(
  username: string,
  password: string
): Promise<AuthSession> {
  const { data } = await dummyJsonClient.post<RawDummyLoginResponse>(
    "/auth/login",
    {
      username: username.trim(),
      password,
      expiresInMins: 120,
    }
  );

  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    },
  };
}

export async function verifyDummyJsonToken(token: string): Promise<AuthUser> {
  const { data } = await dummyJsonClient.get<AuthUser>("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    image: data.image,
  };
}
