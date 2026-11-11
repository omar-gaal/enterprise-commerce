
import type { NextConfig } from "next";

const allowLocalUmbracoImages =
  process.env.NODE_ENV === "development" ||
  process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true";

const nextConfig: NextConfig = {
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
