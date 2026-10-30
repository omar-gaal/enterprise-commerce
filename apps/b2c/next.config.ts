
import type { NextConfig } from "next";

const allowLocalUmbracoImages =
  process.env.NODE_ENV === "development" ||
  process.env.ALLOW_LOCAL_UMBRACO_IMAGES === "true";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    remotePatterns: allowLocalUmbracoImages
      ? [
          {
            protocol: "http",
            hostname: "localhost",
            port: "22579",
            pathname: "/media/**",
          },
        ]
      : [],

    dangerouslyAllowLocalIP: allowLocalUmbracoImages,
  },
};

export default nextConfig;
