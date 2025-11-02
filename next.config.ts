import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Note: CSP warnings in development are expected - Next.js uses eval() for hot module reloading
  // We don't set CSP headers in development to allow Next.js dev tools to work
  // In production, consider setting CSP headers via your hosting platform or middleware
  reactStrictMode: true,
};

export default nextConfig;
