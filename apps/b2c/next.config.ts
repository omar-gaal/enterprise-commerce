
import type { NextConfig } from "next";

const allowLocalUmbracoImages =
  process.env.NODE_ENV === "development" ||
  process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true";

const nextConfig: NextConfig = {
  // The sandbox serves Next on a forwarded loopback port.
  allowedDevOrigins: process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true" ? ["127.0.0.1"] : [],
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    remotePatterns: [
      // Railway Umbraco CMS
      {
        protocol: "https",
        hostname: "umbraco-cms-production.up.railway.app",
        pathname: "/media/**",
      },

      ...(allowLocalUmbracoImages && process.env.UMBRACO_PAGE_API_URL === "https://127.0.0.1:8080"
        ? [{ protocol: "https" as const, hostname: "127.0.0.1", port: "8080", pathname: "/media/**" }]
        : []),

      // Local Umbraco CMS (development only)
      ...(allowLocalUmbracoImages
        ? [
            {
              protocol: "http" as const,
              hostname: "localhost",
              port: "22579",
              pathname: "/media/**",
            },
          ]
        : []),
    ],

    dangerouslyAllowLocalIP: allowLocalUmbracoImages,
  },
};

export default nextConfig;
