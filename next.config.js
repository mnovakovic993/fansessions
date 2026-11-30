/** @type {import('next').NextConfig} */
const security = [
  // Fanvue frames the creator surface and the fan experience, so it must be allowed as a frame ancestor.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://fanvue.com https://*.fanvue.com" },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
];

const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [...security, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' }],
      },
    ];
  },
};

module.exports = nextConfig;
