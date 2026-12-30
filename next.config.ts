import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Next 16 defaults to [75] only; photo breaks need a higher tier for crisp bands.
    qualities: [75, 90],
  },
  async redirects() {
    return [
      {
        source: "/level-8",
        destination: "/penthouses",
        permanent: true,
      },
      {
        source: "/founders-club",
        destination: "/#founders",
        permanent: true,
      },
      {
        source: "/blog",
        destination: "/insights",
        permanent: true,
      },
      {
        source: "/blog/:slug",
        destination: "/insights/:slug",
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
