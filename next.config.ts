import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Images are pre-optimised WebP in /public/images; see README for moving to next/image.
  // The enquiry route reads its email HTML and inline images at runtime, so ship those files with it.
  outputFileTracingIncludes: {
    "/api/enquiry": ["./email-templates/**/*", "./public/images/email/**/*"],
  },
  // Photographs and films keep their file names when replaced, so browsers keep them for a day and
  // may show a stored copy for up to a week while they check for a newer one in the background.
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
