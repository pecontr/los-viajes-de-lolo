import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // En Netlify las fotos subidas se sirven desde Blobs vía /api/uploads;
    // sin optimizarlas ahí garantizamos que next/image las muestre siempre.
    unoptimized: process.env.NETLIFY === "true",
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "60mb",
    },
  },
};

export default nextConfig;
