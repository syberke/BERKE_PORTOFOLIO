/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  devIndicators: false,
  ...(process.env.PORTFOLIO_STATIC === "1" && {
    output: "export",
    images: { unoptimized: true },
  }),
};

export default nextConfig;
