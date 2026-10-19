
import type { UmbracoProductResponse } from "../../types/product";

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

