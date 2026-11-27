import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid the streamed metadata wrapper that extensions are mutating before hydration.
  htmlLimitedBots: /.*/,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
