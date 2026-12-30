import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Calendario CO",
    short_name: "Calendario",
    description: "Festivos de Colombia, eventos, pendientes, gastos y préstamos",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#121212",
    theme_color: "#121212",
    lang: "es-CO",
    icons: [
      { src: `${base}/icon.png`, sizes: "512x512", type: "image/png" },
      { src: `${base}/apple-icon.png`, sizes: "180x180", type: "image/png" },
    ],
  };
}
