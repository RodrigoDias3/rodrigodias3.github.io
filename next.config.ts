import type { NextConfig } from "next";

/**
 * The site is a static export, so it runs on GitHub Pages or any file host.
 * BASE_PATH is the folder it is served from: "/some-repo" on a GitHub project
 * page, empty on a custom domain or a <user>.github.io repository.
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};

export default nextConfig;
