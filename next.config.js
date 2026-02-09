/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Optimize for API routes
  experimental: {
    optimizePackageImports: ["@prisma/client"],
  },
};

module.exports = nextConfig;
