import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @react-pdf/renderer relies on Node built-ins; keep it out of the bundle so
  // the server-side PDF route (consent download) works under Turbopack.
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
