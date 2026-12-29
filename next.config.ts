import type { NextConfig } from "next";

// En GitHub Pages la app vive en /calendario-co (lo define el workflow de publicación).
const base = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Sitio 100% estático: no necesita servidor (los datos se guardan en el dispositivo)
  output: "export",
  basePath: base,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: base },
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
