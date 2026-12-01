import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  // Next 16 blocks dev assets from non-localhost hosts. Playwright and the
  // in-app browser both reach the dev server at 127.0.0.1.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
};

export default nextConfig;
