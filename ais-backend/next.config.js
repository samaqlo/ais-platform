/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', 'localhost:3001']
    }
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('socket.io')
    }
    return config
  }
}

module.exports = nextConfig
