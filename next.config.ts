import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Hanya image Docker yang butuh hasil build mandiri; `npm start` tetap jalan seperti biasa.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  serverExternalPackages: ["@libsql/client"],
  turbopack: { root: path.join(__dirname) },
};

export default nextConfig;
