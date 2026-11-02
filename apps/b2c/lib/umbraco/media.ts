/**
 * The public-facing base URL for Umbraco media/assets.
 * Falls back to UMBRACO_API_URL if you don't need a separate public URL.
 */
const UMBRACO_MEDIA_URL =
  process.env.NEXT_PUBLIC_UMBRACO_MEDIA_URL ?? process.env.UMBRACO_API_URL;

/**
 * Resolves an Umbraco media path/URL into an absolute URL pointing at the
 * public-facing CMS host.
 *
 * Umbraco's Content Delivery API can return media URLs as either:
 *  - a relative path, e.g. "/media/abc123/product.jpg"
 *  - an absolute URL using Umbraco's own internal host, e.g.
 *    "http://localhost:80/media/abc123/product.jpg" (common in docker/dev,
 *    since Umbraco doesn't know its public URL)
 *
 * This normalises both cases to the configured public host, so the browser
 * can actually load the image.
 */
export function getUmbracoMediaUrl(
  path: string | null | undefined,
  baseUrl: string | undefined = UMBRACO_MEDIA_URL
): string | undefined {
  if (!path) return undefined;

  if (!baseUrl) {
    throw new Error(
      "Umbraco media URL is not configured. Set UMBRACO_API_URL or NEXT_PUBLIC_UMBRACO_MEDIA_URL."
    );
  }

  try {
    const resolved = new URL(path, baseUrl); // handles relative paths
    const base = new URL(baseUrl);

    // If Umbraco gave back an absolute URL on its own internal/localhost
    // host, swap in the public host but keep path/query/hash intact.
    if (resolved.host !== base.host) {
      resolved.protocol = base.protocol;
      resolved.host = base.host;
    }

    return resolved.toString();
  } catch {
    return undefined;
  }
}