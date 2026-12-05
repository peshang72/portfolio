import type { NextConfig } from "next";
import { storedFileHost } from "./src/media/upload-rules";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The Owner's uploads live in Vercel Blob; nothing else is optimised.
  images: {
    remotePatterns: [{ protocol: "https", hostname: storedFileHost, pathname: "/**" }],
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
