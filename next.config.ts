import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  output: "standalone",
  serverExternalPackages: ["exceljs"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  headers() {
    const h = [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
    return h;
  },
};

export default nextConfig;
