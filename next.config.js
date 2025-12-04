const { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } = require("next/constants");

/** Content Security Policy tuned for your stack */
const EMOTIONAL_CSP_DIRECTIVES = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    "*.holidaygo2.com"
  ],
  "style-src": [
    "'self'",
    "'unsafe-inline'",
    "fonts.googleapis.com"
  ],
  "font-src": ["'self'", "fonts.gstatic.com", "data:"],
  "img-src": ["'self'", "data:", "*.tile.openstreetmap.org", "res.cloudinary.com"],
  "connect-src": [
    "'self'",
    "*.holidaygo2.com",
    "*.supabase.co",
    "wss://*.holidaygo2.com"
  ],
  "frame-src": ["'self'", "*.mapbox.com"],
  "manifest-src": ["'self'"],
  "media-src": ["'self'", "data:", "res.cloudinary.com"],
  "worker-src": ["'self'", "blob:"]
};

/** @type {(phase: string) => import('next').NextConfig} */
module.exports = (phase) => {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const isProd = phase === PHASE_PRODUCTION_BUILD;

  const config = {
    poweredByHeader: false,
    generateEtags: false,
    reactStrictMode: true,
    trailingSlash: false,
    productionBrowserSourceMaps: isDev,

    experimental: {
      optimizeCss: true,
      scrollRestoration: true,
      instrumentationHook: true,
      workerThreads: true,
      cpus: 4,
      largePageDataBytes: 512 * 1000
    },

    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "**.supabase.co"
        },
        {
          protocol: "https",
          hostname: "res.cloudinary.com"
        }
      ],
      minimumCacheTTL: 86400,
      formats: ["image/avif", "image/webp"],
      dangerouslyAllowSVG: true,
      contentDispositionType: "inline"
    },

    compress: true,

    // 🔧 Disable ESLint from breaking production builds
    eslint: {
      ignoreDuringBuilds: true
    },

    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            { key: "X-DNS-Prefetch-Control", value: "on" },
            {
              key: "Strict-Transport-Security",
              value: "max-age=63072000; includeSubDomains; preload"
            },
            { key: "X-XSS-Protection", value: "1; mode=block" },
            { key: "X-Frame-Options", value: "SAMEORIGIN" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            {
              key: "Referrer-Policy",
              value: "strict-origin-when-cross-origin"
            },
            {
              key: "Permissions-Policy",
              value: "microphone=(), camera=(), geolocation=(), interest-cohort=()"
            },
            {
              key: "Resonance-Stability",
              value: "stability=0.9"
            },
            {
              key: "Cognitive-Load",
              value: "max=0.7"
            },
            {
              key: "Content-Security-Policy",
              value: Object.entries(EMOTIONAL_CSP_DIRECTIVES)
                .map(([k, v]) => `${k} ${v.join(" ")}`)
                .join("; ") + ";"
            }
          ]
        },
        {
          source: "/fonts/:font*",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=31536000, immutable"
            },
            {
              key: "Access-Control-Allow-Origin",
              value: "*"
            }
          ]
        }
      ];
    },

    async redirects() {
      return [
        {
          source: "/agents/:path*",
          destination: "/404",
          permanent: false
        }
      ];
    },

    async rewrites() {
      return {
        beforeFiles: [],
        afterFiles: [],
        fallback: []
      };
    },

    logging: {
      fetches: {
        fullUrl: true
      }
    },

    output: isProd ? "standalone" : undefined,
    swcMinify: true
  };

  return config;
};
