/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  // Deliberately minimal: blocks embedding and plugin content without
  // restricting scripts, which would need care around Turnstile and fonts.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

const nextConfig = {
  reactStrictMode: true,
  // The post share image reads the logo from public/ at request time, so make
  // sure Vercel bundles it with that route's function.
  outputFileTracingIncludes: {
    "/posts/[slug]/opengraph-image": ["./public/logos/**"],
  },
  poweredByHeader: false,
  // Writing-first version: the /talk page is parked on the sales-funnel branch.
  async redirects() {
    return [
      { source: "/talk", destination: "/about", permanent: false },
      // One smoke test now, at /levelup. Older test addresses send people there.
      { source: "/for-founders", destination: "/levelup", permanent: false },
      { source: "/for-hr", destination: "/levelup", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The Level Up workbook is only for people who finish the diagnostic, so keep
      // its file out of search results. (robots.txt alone wouldn't stop indexing.)
      { source: "/files/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
