import type { NextConfig } from "next";

const mediaBase = process.env.NEXT_PUBLIC_UMBRACO_MEDIA_URL ?? process.env.UMBRACO_API_URL;
const mediaOrigin = mediaBase ? new URL(mediaBase) : undefined;

const nextConfig: NextConfig = {
  // The sandbox serves Next on a forwarded loopback port.
  allowedDevOrigins: process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true" ? ["127.0.0.1"] : [],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: mediaOrigin
      ? [{ hostname: mediaOrigin.hostname, port: mediaOrigin.port, pathname: "/media/**" }]
      : [],
    dangerouslyAllowLocalIP: process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true",
  },
};

export default nextConfig;
