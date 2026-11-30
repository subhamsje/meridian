import type { NextConfig } from "next";

const isGhPages = process.env.GITHUB_PAGES === "true";
const repoName = "meridian";

const nextConfig: NextConfig = {
  /* config options here */
  output: isGhPages ? "export" : undefined,
  basePath: isGhPages ? `/${repoName}` : undefined,
  assetPrefix: isGhPages ? `/${repoName}/` : undefined,
  images: {
    unoptimized: true,
  },
  cacheComponents: isGhPages ? false : true,
  partialPrefetching: isGhPages ? false : true,
  async rewrites() {
    if (isGhPages) {
      return [];
    }
    return [
      {
        source: "/api/v1/:path*",
        destination: "http://127.0.0.1:8000/api/v1/:path*",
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
