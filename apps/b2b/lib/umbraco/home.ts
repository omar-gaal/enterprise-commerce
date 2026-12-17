import "server-only";

type Properties = Record<string, unknown>;
export type Block = { id: string; contentType: string; properties: Properties };

function record(value: unknown): value is Properties {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function blocks(list: unknown): Block[] {
  if (!record(list) || !Array.isArray(list.items)) return [];
  return list.items.flatMap((item) => {
    const content = item?.content;
    if (!record(content) || !record(content.properties) ||
        typeof content.id !== "string" || typeof content.contentType !== "string") return [];
    return [{ id: content.id, contentType: content.contentType, properties: content.properties }];
  });
}

export function first(value: unknown): Properties {
  return Array.isArray(value) && record(value[0]) ? value[0] : {};
}

export function link(value: unknown) {
  const item = first(value);
  const href = text(record(item.route) ? item.route.path : item.url);
  if (/^(?:\/(?![\/\\])|#)/.test(href)) return href;
  if (!/^https?:\/\//i.test(href)) return;
  try {
    const url = new URL(href);
    if (!url.username && !url.password) return url.href;
  } catch {
    return;
  }
}

export async function getHomeBlocks() {
  const path = process.env.UMBRACO_B2B_HOME_PATH;
  const base = process.env.UMBRACO_PAGE_API_URL || process.env.UMBRACO_API_URL;
  if (!path || !base) return [];
  const url = new URL("/umbraco/delivery/api/v2/content/item/" + path.replace(/^\/+/, ""), base);
  const response = await fetch(url, { cache: "no-store" });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`Failed to fetch B2B homepage: ${response.status}`);
  const page = await response.json();
  return page?.contentType === "homePage" ? blocks(page.properties?.pageBlocks) : [];
}
