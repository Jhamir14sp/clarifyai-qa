import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build portable para un servidor propio con Node.js (sin dependencias de un proveedor de hosting).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // La raíz es esta carpeta: evita que Next tome un package-lock.json de una carpeta superior.
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    return [{ source: "/", destination: "/proyectos", permanent: false }];
  },
};

export default nextConfig;
