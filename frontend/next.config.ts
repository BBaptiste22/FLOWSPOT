import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["10.11.72.58"],
  experimental: {
    externalDir: true,
  },
};

export default nextConfig;
