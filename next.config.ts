import type { NextConfig } from "next";
import { posthogProxyRewrites } from "./src/domain/posthog-config";

const nextConfig: NextConfig = {
  // PostHog's API paths end with a slash; don't let Next redirect them.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return posthogProxyRewrites(process.env.NEXT_PUBLIC_POSTHOG_HOST);
  },
};

export default nextConfig;
