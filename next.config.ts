import type { NextConfig } from 'next';

// Debtvia is frontend-only: every page is statically generated at build time
// and exported as plain HTML/CSS/JS (out/), so it can be hosted free on
// Cloudflare Pages, Vercel or Firebase Hosting with no server at all.
const nextConfig: NextConfig = {
  output: 'export',
  // Keep the original URL shape: /calculators/loan-payoff-calculator/
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
