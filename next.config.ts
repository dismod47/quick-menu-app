import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {},
  webpack: (config, { isServer }) => {
    // Mark native modules as external for client-side builds
    if (!isServer) {
      config.resolve = config.resolve || {};
      config.resolve.fallback = {
        ...config.resolve.fallback,
        'node-gyp-build': false,
        'bcrypt': false,
        '@prisma/client': false,
        '@libsql/client': false,
        '@libsql/hrana-client': false,
        '@libsql/isomorphic-fetch': false,
        '@libsql/isomorphic-ws': false,
        '@libsql/core': false,
      };
    }

    // Ignore non-JS files in node_modules that webpack tries to parse
    config.module.rules.push({
      test: /\.(md|d\.ts|node|LICENSE)$/,
      type: 'asset/source',
      include: /node_modules/,
    });

    return config;
  },
  serverExternalPackages: [
    'bcrypt',
    'node-gyp-build',
    '@prisma/client',
    '@prisma/adapter-libsql',
    '@libsql/client',
    '@libsql/hrana-client',
    '@libsql/isomorphic-fetch',
    '@libsql/isomorphic-ws',
    '@libsql/core',
  ],
}

export default nextConfig
