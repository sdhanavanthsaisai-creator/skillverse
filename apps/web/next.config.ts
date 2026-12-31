import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@skillverse/shared', '@skillverse/game-schema', '@skillverse/game-engine'],
  // Lint is a separate CI step (`npm run lint`). Keep the production build
  // focused on types and bundling.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  poweredByHeader: false,
};

export default nextConfig;
