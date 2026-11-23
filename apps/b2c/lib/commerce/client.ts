import "server-only";
import { parseOrder } from "./cart-schema";
import type { CommerceCart, CommerceOrder } from "./types";

export type { CommerceCart } from "./types";

const UMBRACO_API_URL = process.env.UMBRACO_API_URL;
const COMMERCE_API_KEY = process.env.UMBRACO_COMMERCE_API_KEY;

const STORE_ALIAS = "headlessCommerceStore";

/** Shared transport only; operations own status handling and response validation. */
async function requestCommerce(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }
  if (!COMMERCE_API_KEY) {
    throw new Error("UMBRACO_COMMERCE_API_KEY is not configured");
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Api-Key", COMMERCE_API_KEY);
  headers.set("Store", STORE_ALIAS);
  if (init.body != null) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(
    new URL(
      `/umbraco/commerce/storefront/api/v1/${path}`,
      UMBRACO_API_URL,
    ).toString(),
    { ...init, headers, cache: "no-store" },
  );
}

export async function createCart(): Promise<CommerceCart> {
  const response = await requestCommerce("orders", {
    method: "POST",
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to create cart: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("id" in data) ||
    typeof data.id !== "string"
  ) {
    throw new Error("Invalid cart response from Umbraco Commerce");
  }

  return { id: data.id };
}

export async function addProductToCart(
  orderId: string,
  productReference: string,
): Promise<void> {
  const response = await requestCommerce(`order/${encodeURIComponent(orderId)}`, {
    method: "POST",
    body: JSON.stringify({ productReference, quantity: 1 }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to add product to cart: ${response.status} ${response.statusText}`,
    );
  }
}

export async function getCartQuantity(orderId: string): Promise<number | null> {
  // Keep the header's quantity-only projection separate from full cart reads.
  const query = new URLSearchParams({ fields: "totalQuantity" });
  const response = await requestCommerce(
    `order/${encodeURIComponent(orderId)}?${query}`,
    { method: "GET" },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch cart quantity: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("totalQuantity" in data) ||
    typeof data.totalQuantity !== "number" ||
    !Number.isFinite(data.totalQuantity) ||
    data.totalQuantity < 0
  ) {
    throw new Error("Invalid cart quantity response");
  }

  return data.totalQuantity;
}

// Full orders intentionally omit `fields`: top-level projections null nested values.
async function requestOrder(
  orderId: string,
  suffix = "",
  init?: RequestInit,
): Promise<Response> {
  return requestCommerce(`order/${encodeURIComponent(orderId)}${suffix}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
    // Preserve the timeout already used by full reads and line mutations.
    signal: AbortSignal.timeout(15000),
  });
}

export async function getCart(orderId: string): Promise<CommerceOrder | null> {
  const response = await requestOrder(orderId);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to load cart: ${response.status}`);
  const order = parseOrder(await response.json());
  if (order.id.toLowerCase() !== orderId.toLowerCase())
    throw new Error("Cart identifier mismatch");
  return order;
}

export async function updateCartLine(
  orderId: string,
  lineId: string,
  quantity: number,
): Promise<void> {
  const response = await requestOrder(
    orderId,
    `/item/${encodeURIComponent(lineId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    },
  );
  if (!response.ok)
    throw new Error(`Failed to update cart: ${response.status}`);
}

export async function removeCartLine(
  orderId: string,
  lineId: string,
): Promise<void> {
  const response = await requestOrder(
    orderId,
    `/item/${encodeURIComponent(lineId)}`,
    { method: "DELETE" },
  );
  if (!response.ok)
    throw new Error(`Failed to remove cart line: ${response.status}`);
}
