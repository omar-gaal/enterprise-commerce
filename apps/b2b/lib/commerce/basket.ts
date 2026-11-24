import "server-only";

import { cache } from "react";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const apiUrl = process.env.UMBRACO_API_URL;
const apiKey = process.env.UMBRACO_B2B_COMMERCE_API_KEY?.trim() ||
  process.env.UMBRACO_COMMERCE_API_KEY?.trim();
const store = process.env.UMBRACO_B2B_COMMERCE_STORE_ALIAS;
const cookieName = "forma_b2b_basket";

export const basketIsConfigured = Boolean(apiUrl && apiKey && store);
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Price = { value: { formatted: { withTax: string } } };

type BasketLine = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: Price;
  totalPrice: Price;
};

type Basket = {
  id: string;
  isFinalized: boolean;
  totalQuantity: number;
  orderLines: BasketLine[];
  subtotalPrice: Price;
};

function signature(id: string) {
  if (!apiKey) throw new Error("B2B Commerce key is missing");
  return createHmac("sha256", apiKey)
    .update(`${cookieName}:${store}:${id}`)
    .digest();
}

async function readBasketId() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!basketIsConfigured || !value) return undefined;

  const [id, digest, ...rest] = value.split(".");
  if (rest.length || !uuid.test(id) || !/^[0-9a-f]{64}$/.test(digest ?? "")) {
    return undefined;
  }

  return timingSafeEqual(Buffer.from(digest, "hex"), signature(id)) ? id : undefined;
}

export async function saveBasketId(id: string) {
  (await cookies()).set(cookieName, `${id}.${signature(id).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function request(path: string, method = "GET", payload?: object) {
  if (!apiUrl || !apiKey || !store) throw new Error("B2B Commerce is not configured");

  return fetch(new URL(`/umbraco/commerce/storefront/api/v1/${path}`, apiUrl), {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Api-Key": apiKey,
      Store: store,
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
}

export const getBasket = cache(async (): Promise<Basket | null> => {
  const id = await readBasketId();
  if (!id) return null;

  const response = await request(`order/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not read B2B basket: ${response.status}`);

  const basket: Basket = await response.json();
  if (
    basket.id?.toLowerCase() !== id.toLowerCase() ||
    typeof basket.isFinalized !== "boolean" ||
    !Array.isArray(basket.orderLines) ||
    !Number.isSafeInteger(basket.totalQuantity) ||
    basket.totalQuantity < 0
  ) {
    throw new Error("Invalid B2B basket response");
  }
  if (basket.isFinalized) return null;

  const lines = basket.orderLines;
  if (
    lines.some((line) =>
      !line || typeof line.id !== "string" || !uuid.test(line.id) ||
      typeof line.name !== "string" || typeof line.sku !== "string" ||
      !Number.isSafeInteger(line.quantity) || line.quantity < 1 ||
      typeof line.unitPrice?.value?.formatted?.withTax !== "string" ||
      typeof line.totalPrice?.value?.formatted?.withTax !== "string"
    ) ||
    basket.totalQuantity !== lines.reduce((total, line) => total + line.quantity, 0) ||
    (lines.length > 0 && typeof basket.subtotalPrice?.value?.formatted?.withTax !== "string")
  ) {
    throw new Error("Incomplete B2B basket");
  }

  return basket;
});

export async function createBasket() {
  const response = await request("orders", "POST", {});
  if (!response.ok) throw new Error(`Could not create B2B basket: ${response.status}`);
  const { id }: { id?: string } = await response.json();
  if (!id || !uuid.test(id)) throw new Error("Invalid B2B basket ID");
  return id;
}

export async function addBasketItem(id: string, productReference: string) {
  const response = await request(`order/${id}`, "POST", { productReference, quantity: 1 });
  if (!response.ok) throw new Error(`Could not add B2B basket item: ${response.status}`);
}

export async function updateBasketItem(id: string, lineId: string, quantity: number | null) {
  const path = `order/${id}/item/${lineId}`;
  const response = quantity === null
    ? await request(path, "DELETE")
    : await request(path, "PATCH", { quantity });
  if (!response.ok) throw new Error(`Could not update B2B basket item: ${response.status}`);
}
