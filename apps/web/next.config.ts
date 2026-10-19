
import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    remotePatterns: isDevelopment
      ? [
          {
            protocol: "http",
            hostname: "localhost",
            port: "22579",
            pathname: "/media/**",
          },
        ]
      : [],

    dangerouslyAllowLocalIP: isDevelopment,
  },
};

export default nextConfig;
