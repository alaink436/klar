import type { NextConfig } from "next";

// Security headers applied to all routes. CSP intentionally permissive on
// script-src ('unsafe-inline' needed for the inline THEME_INIT script in
// /admin) but tightens the rest (frame-ancestors, base-uri, etc).
const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // 'unsafe-eval' in dev only: React's development build calls eval() for
      // its debugging features, and without it the console fills with CSP
      // errors on every local page load. Production never needs it.
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"} https://va.vercel-scripts.com`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob:",
      // Permit Brevo/Supabase POST targets
      "frame-src 'self'",
      // blob: the hero's iPhone model (three.js GLTFLoader) fetches its own textures as blob URLs
      "connect-src 'self' blob: https://*.supabase.co https://api.brevo.com https://va.vercel-scripts.com",
      // Only Klar itself may embed Klar pages
      "frame-ancestors 'self'",
      "base-uri 'self'",
      // checkout.stripe.com: the Klar OS buy buttons POST to /api/os/checkout,
      // which answers with a 303 to Stripe. Firefox applies form-action to the
      // redirect target as well, so without it listed the purchase dies after
      // the session is already created.
      "form-action 'self' https://*.supabase.co https://api.brevo.com https://checkout.stripe.com",
      "object-src 'none'",
      // Produktion only, aus demselben Grund wie 'unsafe-eval' weiter oben, nur
      // andersherum. Lokal laeuft der Server auf http, und die Admin-Routen
      // leiten mit einer ABSOLUTEN Adresse zurueck. Der Browser stuft die auf
      // https hoch, wo nichts lauscht, und jeder fetch, der einer solchen
      // Weiterleitung folgt, stirbt mit ERR_SSL_PROTOCOL_ERROR. Genau das hat
      // am 2026-08-26 die Aktionen ohne Seitenwechsel lokal unpruefbar
      // gemacht. In Produktion ist ohnehin alles https, dort aendert sich
      // durch diese Zeile nichts.
      ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
  },
  // HSTS: 1 year + subdomains, eligible for HSTS preload registry
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Restrict powerful APIs the site doesn't use
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "midi=()",
      "magnetometer=()",
      "gyroscope=()",
      "accelerometer=()",
      "interest-cohort=()",
    ].join(", "),
  },
  // Browser opt-in to cross-origin isolation hints (mild, not enforced)
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // The token page (admin/tokens/route.ts) renders its own HTML and inlines
  // admin.css read from disk, so the file must ship with that function.
  outputFileTracingIncludes: {
    "/admin/tokens": ["./src/app/admin/admin.css"],
    // lib/imageMatch loads OpenCV (WASM, 12 MB) at run time with createRequire,
    // which the file tracer cannot follow; the ingest route needs it on disk.
    "/api/post-views/ingest": ["./node_modules/@techstark/opencv-js/**"],
  },
  serverExternalPackages: ["@techstark/opencv-js"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  // Focus Crew was renamed to Learnbound on 2026-10-08. Old links, including
  // the legal pages in App Store Connect, keep working.
  async redirects() {
    return [
      { source: "/focuscrew", destination: "/learnbound", permanent: true },
      { source: "/focuscrew/:path*", destination: "/learnbound/:path*", permanent: true },
      // Anime Vault becomes Couchlings (2026-12-25). App Store Connect, Play and
      // released builds still name the old legal address. The landing page stays
      // at /animevault, so /couchlings leads there, for now (not permanent).
      { source: "/animevault/privacy", destination: "/couchlings/privacy", permanent: true },
      { source: "/animevault/terms", destination: "/couchlings/terms", permanent: true },
      { source: "/couchlings", destination: "/animevault", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Apply security headers site-wide
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
      {
        // Admin must never be cached anywhere (dynamic per-user data)
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, max-age=0" },
        ],
      },
      {
        source: "/admin",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, max-age=0" },
        ],
      },
      {
        // Service worker: scoped + never cached
        source: "/admin-sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/admin" },
          { key: "Cache-Control", value: "no-cache" },
          { key: "Content-Type", value: "text/javascript; charset=utf-8" },
        ],
      },
      {
        // Static assets in /public/* can be cached aggressively (immutable
        // by file content; Next handles hashed routes separately).
        source: "/icons/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/screenshots/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/logo/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
