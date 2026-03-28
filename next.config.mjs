/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
   allowedDevOrigins: ["26.173.246.10", "192.168.100.67", "localhost", "127.0.0.1"],
};

export default nextConfig;
