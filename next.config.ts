import type { NextConfig } from "next";

const securityHeaders = [
  // Stops other websites from showing these pages inside their own, to trick staff into clicking
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
  // Every page's address starts with its language. Older links without one go to the English page.
  // Files (anything with a dot) and the admin page keep their own addresses.
  redirects: async () => [
    { source: "/", destination: "/en", permanent: true },
    {
      source: "/:path((?!en$|en/|fr$|fr/|admin$|admin/|api/|_next/|_vercel/|.*\\.).*)",
      destination: "/en/:path",
      permanent: true,
    },
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
