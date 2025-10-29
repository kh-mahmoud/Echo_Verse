import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript:{
    ignoreBuildErrors: true,
  },
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lovely-flamingo-139.convex.cloud",
      },
           {
        protocol: "https",
        hostname: "hidden-shepherd-140.convex.cloud",
      },
      {
        protocol:"https",
        hostname:"img.clerk.com"
      }
    ],
  },
};

export default nextConfig;
