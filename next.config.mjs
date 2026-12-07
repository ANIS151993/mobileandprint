/**
 * Static export: Cloudflare Pages serves the `out/` folder as plain files.
 * Live data (prices, hours, bookings) is read in the browser from the
 * company database, so the site never needs a rebuild to stay current.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
