import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // BUILD ROOT / 构建根目录：Trace only this app when it lives inside another workspace. 独立构建时只追踪本项目。
  outputFileTracingRoot: __dirname,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
