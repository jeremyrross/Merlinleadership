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
      // One smoke test now: the founders page sends people to the shared page.
      { source: "/for-founders", destination: "/for-hr", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
