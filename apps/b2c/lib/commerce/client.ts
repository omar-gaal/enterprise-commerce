
import "server-only";

const UMBRACO_API_URL = process.env.UMBRACO_API_URL;
const COMMERCE_API_KEY = process.env.UMBRACO_COMMERCE_API_KEY;

const STORE_ALIAS = "headlessCommerceStore";

export type CommerceCart = {
  id: string;
};

export async function createCart(): Promise<CommerceCart> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  if (!COMMERCE_API_KEY) {
    throw new Error("UMBRACO_COMMERCE_API_KEY is not configured");
  }

  const url = new URL(
    "/umbraco/commerce/storefront/api/v1/orders",
    UMBRACO_API_URL
  );

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Api-Key": COMMERCE_API_KEY,
      Store: STORE_ALIAS,
    },
    body: JSON.stringify({}),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to create cart: ${response.status} ${response.statusText}`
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
  productReference: string
): Promise<void> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  if (!COMMERCE_API_KEY) {
    throw new Error("UMBRACO_COMMERCE_API_KEY is not configured");
  }

  const url = new URL(
    `/umbraco/commerce/storefront/api/v1/order/${encodeURIComponent(orderId)}`,
    UMBRACO_API_URL
  );

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Api-Key": COMMERCE_API_KEY,
      Store: STORE_ALIAS,
    },
    body: JSON.stringify({
      productReference,
      quantity: 1,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to add product to cart: ${response.status} ${response.statusText}`
    );
  }
}



export async function getCartQuantity(
  orderId: string
): Promise<number | null> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  if (!COMMERCE_API_KEY) {
    throw new Error("UMBRACO_COMMERCE_API_KEY is not configured");
  }

  const url = new URL(
    `/umbraco/commerce/storefront/api/v1/order/${encodeURIComponent(orderId)}`,
    UMBRACO_API_URL
  );

  // Only retrieve the quantity needed by the header.
  url.searchParams.set("fields", "totalQuantity");

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Api-Key": COMMERCE_API_KEY,
      Store: STORE_ALIAS,
    },
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch cart quantity: ${response.status} ${response.statusText}`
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
