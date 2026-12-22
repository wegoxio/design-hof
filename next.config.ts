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
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cataloguer-products-bucket.s3.eu-north-1.amazonaws.com" },
      { protocol: "https", hostname: "cataloguer-products-bucket.s3.amazonaws.com" },
    ],
  },
};

export default nextConfig;
