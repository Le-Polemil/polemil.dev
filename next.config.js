/** @type {import('next').NextConfig} */
const path = require('path');
const { LOCALES, DEFAULT_LOCALE } = require('./src/content/locales');

const nextConfig = {
  // Image Docker minimale : serveur + deps tracées dans .next/standalone.
  output: 'standalone',
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
  },
  i18n: {
    locales: [...LOCALES],
    defaultLocale: DEFAULT_LOCALE,
  },
  // In every language: Next.js adds /en and /ru to both sides.
  redirects: async () => [
    { source: '/timeline', destination: '/experiences', permanent: true },
  ],
};

module.exports = nextConfig;
