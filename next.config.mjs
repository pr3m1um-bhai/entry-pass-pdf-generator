/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the whole site is plain HTML/CSS/JS files.
  // No server, no API routes, no environment variables needed.
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
