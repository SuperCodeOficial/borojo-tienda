import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Las imágenes de productos están en /public/productos (SVG locales):
  // no hace falta permitir dominios externos. Las fotos del Pacífico se
  // sirven en AVIF (más liviano) o WebP, según lo que acepte el navegador.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
