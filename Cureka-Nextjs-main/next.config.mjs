
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.cureka.com",
      },
      {
        protocol: "https",
        hostname: "cureka-static.s3.ap-south-1.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "backend.cureka.com",
        pathname: "/files/**",
      },
       {
        protocol: "http",
        hostname: "170.64.134.195",
        pathname: "/files/**",
      },
      {
        protocol: "https",
        hostname: "170.64.134.195",
        pathname: "/files/**",
      },
      { protocol: "https", hostname: "d38nz3lowmn6le.cloudfront.net", pathname: "/**" },
      {
        protocol: "https",
        hostname: "example.com",
        pathname: "/**",     
      },
    ],
  },
  experimental: {
    turbo: {}, 
  },
  output: "standalone",
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
