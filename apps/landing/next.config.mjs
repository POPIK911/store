/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Линтинг выполняется единой командой монорепы (npm run lint), не на сборке.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
