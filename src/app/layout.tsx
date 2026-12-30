import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Navegacion } from "@/components/Navegacion";
import { Arranque } from "@/components/Arranque";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const serif = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Calendario CO",
  description: "Festivos de Colombia, eventos, pendientes, gastos y préstamos",
  icons: { icon: `${base}/icon.png`, apple: `${base}/apple-icon.png` },
  appleWebApp: { capable: true, title: "Calendario CO", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#121212",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pt-[env(safe-area-inset-top)] font-sans">
        {children}
        <Navegacion />
        <Arranque />
      </body>
    </html>
  );
}
