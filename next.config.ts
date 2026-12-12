import type { NextConfig } from "next";

const securityHeaders = [
  // Other sites can't show this app inside a frame (stops click-tricks).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Browsers must treat files as the type we say they are.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Don't send full page addresses to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The app never needs the camera, mic or location.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
