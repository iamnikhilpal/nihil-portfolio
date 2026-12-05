// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  distDir: "build",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Dev only: `next dev` doesn't map directory URLs in public/ to index.html.
  // The static export (and production hosting) already does this natively.
  ...(process.env.NODE_ENV === "development" && {
    async rewrites() {
      return [
        {
          source: "/projects/ai-workbench/",
          destination: "/projects/ai-workbench/index.html",
        },
        {
          source: "/projects/ai-workbench/:page(providers|vault|optimize)/",
          destination: "/projects/ai-workbench/:page/index.html",
        },
      ];
    },
  }),
};

export default nextConfig;