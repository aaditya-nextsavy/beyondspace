import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Images are pre-optimised WebP in /public/images; see README for moving to next/image.
  // The enquiry route reads its email HTML from /email-templates at runtime, so ship those files with it.
  outputFileTracingIncludes: {
    "/api/enquiry": ["./email-templates/**/*"],
  },
};

export default nextConfig;
