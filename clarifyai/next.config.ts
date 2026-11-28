import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build portable para un servidor propio con Node.js (sin dependencias de un proveedor de hosting).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
