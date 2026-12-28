import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/level-8",
        destination: "/penthouses",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.thebeachmaker.com" }],
        destination: "https://thebeachmaker.com/:path*",
        permanent: true,
      },
    ];
  },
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
