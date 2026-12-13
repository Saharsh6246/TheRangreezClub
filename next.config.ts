import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static site: no server needed, so it can be hosted free anywhere.
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
