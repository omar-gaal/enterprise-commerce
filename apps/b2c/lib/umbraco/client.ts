
import type { UmbracoProductResponse } from "../../types/product";
import type { UmbracoPage } from "../../types/cms";

const UMBRACO_API_URL = process.env.UMBRACO_API_URL;

export async function getProducts(): Promise<UmbracoProductResponse> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  const url = new URL(
    "/umbraco/delivery/api/v2/content",
    UMBRACO_API_URL
  );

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
      `Failed to fetch products: ${response.status} ${response.statusText}`
    );
  }

  const data: UmbracoProductResponse = await response.json();
  return data;
}



export async function getPageByPath(
  path: string
): Promise<UmbracoPage | null> {
  if (!UMBRACO_API_URL) {
    throw new Error("UMBRACO_API_URL is not configured");
  }

  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const url = new URL(
    `/umbraco/delivery/api/v2/content/item${normalizedPath}`,
    UMBRACO_API_URL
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
      `Failed to fetch CMS page: ${response.status} ${response.statusText}`
    );
  }

  const page: UmbracoPage = await response.json();

  return page;
}
