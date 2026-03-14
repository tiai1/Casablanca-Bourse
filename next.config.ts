import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Suppress yahoo-finance2 server-only warnings in client bundle
  serverExternalPackages: ['yahoo-finance2'],
}

export default nextConfig
