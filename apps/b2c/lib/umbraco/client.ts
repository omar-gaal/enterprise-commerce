import type { UmbracoProductResponse } from "../../types/product";
import type { UmbracoPage } from "../../types/cms";

const UMBRACO_API_URL = process.env.UMBRACO_API_URL;

export async function getProducts(): Promise<UmbracoProductResponse> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  const url = new URL("/umbraco/delivery/api/v2/content", UMBRACO_API_URL);

  url.searchParams.set("filter", "contentType:product");

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch products: ${response.status} ${response.statusText}`,
    );
  }

  const data: UmbracoProductResponse = await response.json();
  return data;
}

export async function getPageByPath(path: string): Promise<UmbracoPage | null> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const url = new URL(
    `/umbraco/delivery/api/v2/content/item${normalizedPath}`,
    normalizedPath === "/home/" ? process.env.UMBRACO_PAGE_API_URL || UMBRACO_API_URL : UMBRACO_API_URL,
  );

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch CMS page: ${response.status} ${response.statusText}`,
    );
  }

  const page: UmbracoPage = await response.json();

  return page;
}

/** Paginate image enrichment so carts can reference products beyond the first CMS page. */
export async function getProductImages(): Promise<Map<string, string>> {
  if (!UMBRACO_API_URL) throw new Error("UMBRACO_API_URL is not configured");
  const images = new Map<string, string>();
  let skip = 0;
  let total: number;
  do {
    const url = new URL("/umbraco/delivery/api/v2/content", UMBRACO_API_URL);
    url.searchParams.set("filter", "contentType:product");
    url.searchParams.set("take", "100");
    url.searchParams.set("skip", String(skip));
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok)
      throw new Error(`Failed to fetch product images: ${response.status}`);
    const data: unknown = await response.json();
    if (
      !data ||
      typeof data !== "object" ||
      !("items" in data) ||
      !Array.isArray(data.items) ||
      !("total" in data) ||
      typeof data.total !== "number" ||
      !Number.isSafeInteger(data.total) ||
      data.total < 0
    )
      throw new Error("Invalid CMS collection");
    total = data.total;
    for (const value of data.items) {
      const item: unknown = value;
      if (
        !item ||
        typeof item !== "object" ||
        !("id" in item) ||
        typeof item.id !== "string" ||
        !("properties" in item)
      )
        continue;
      const properties = item.properties;
      if (
        !properties ||
        typeof properties !== "object" ||
        !("productImage" in properties) ||
        !Array.isArray(properties.productImage)
      )
        continue;
      const image: unknown = properties.productImage[0];
      if (
        image &&
        typeof image === "object" &&
        "url" in image &&
        typeof image.url === "string"
      ) {
        images.set(item.id.toLowerCase(), image.url);
      }
    }
    skip += data.items.length;
    if (!data.items.length && skip < total)
      throw new Error("Incomplete CMS collection");
  } while (skip < total);
  return images;
}
