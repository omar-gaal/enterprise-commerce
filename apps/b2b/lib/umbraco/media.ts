import "server-only";

const mediaBase = process.env.NEXT_PUBLIC_UMBRACO_MEDIA_URL ?? process.env.UMBRACO_API_URL;

export function getProductImageUrl(path: string | undefined) {
  if (!path || !mediaBase) return undefined;

  try {
    const { pathname, search } = new URL(path, mediaBase);
    if (!pathname.startsWith("/media/")) return undefined;
    return new URL(pathname + search, mediaBase).href;
  } catch {
    return undefined;
  }
}
