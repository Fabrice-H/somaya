import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://vercel.live https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.r2.dev https://images.unsplash.com https://vercel.live https://vercel.com https://www.facebook.com",
  "media-src 'self' blob: https://res.cloudinary.com https://*.r2.dev",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://api.cloudinary.com https://graph.facebook.com https://www.facebook.com https://connect.facebook.net https://vercel.live wss://ws-us3.pusher.com",
  "frame-src https://www.google.com https://vercel.live https://www.facebook.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const privateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/api/:path*", headers: privateHeaders },
      { source: "/webhooks/:path*", headers: privateHeaders },
    ];
  },
  async redirects() {
    return [
      { source: "/categories", destination: "/catalogue", permanent: true },
      { source: "/admin/temoignages", destination: "/admin/reglages", permanent: true },
      { source: "/admin/hero-banner", destination: "/admin/reglages", permanent: true },
    ];
  },
  async rewrites() {
    const loginPath = process.env.ADMIN_LOGIN_PATH?.trim().toLowerCase();
    if (loginPath && /^\/[a-z0-9][a-z0-9-]{7,63}$/.test(loginPath) && !loginPath.startsWith("/admin")) {
      return [{ source: loginPath, destination: "/admin/login" }];
    }
    return [];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pub-70237290d6bb438480eedbe02be33f65.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
