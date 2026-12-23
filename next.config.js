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

};

module.exports = nextConfig;
