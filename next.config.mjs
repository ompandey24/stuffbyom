/** @type {import('next').NextConfig} */
const exporting = process.env.EXPORT === '1';
const nextConfig = {
  reactStrictMode: true,
  ...(exporting ? { output: 'export', trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
