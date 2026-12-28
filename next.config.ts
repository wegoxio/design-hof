import type { NextConfig } from "next";
import h1CategoryRedirects from "./h1-category-redirects.json";

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(h1CategoryRedirects).map(([previous, current]) => ({
      source: "/:section(mobiliario-h1|mobiliario|coleccion|new-in|special-prices)",
      has: [{ type: "query" as const, key: "categoria", value: previous }],
      destination: `/:section?categoria=${current}`,
      permanent: true,
    }));
  },
  ...(process.env.DEPLOY_TARGET === "standalone" ? { output: "standalone" as const } : {}),
  images: {
    unoptimized: process.env.NODE_ENV === "development" && Boolean(process.env.CATALOG_API_URL),
    remotePatterns: [
      ...(process.env.CATALOG_API_URL ? [{ protocol: new URL(process.env.CATALOG_API_URL).protocol.replace(":", "") as "http" | "https", hostname: new URL(process.env.CATALOG_API_URL).hostname, port: new URL(process.env.CATALOG_API_URL).port, pathname: "/static/product-images/**" }] : []),
      { protocol: "https", hostname: "cataloguer-products-bucket.s3.eu-north-1.amazonaws.com" },
      { protocol: "https", hostname: "cataloguer-products-bucket.s3.amazonaws.com" },
    ],
  },
};

export default nextConfig;
