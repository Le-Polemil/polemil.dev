/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  // Image Docker minimale : serveur + deps tracées dans .next/standalone.
  output: 'standalone',
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
  },
  i18n: {
    locales: ["fr","en"],
    defaultLocale: "fr",
  },

};

module.exports = nextConfig;
