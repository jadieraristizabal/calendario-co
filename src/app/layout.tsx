import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navegacion } from "@/components/Navegacion";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Calendario CO",
  description: "Festivos de Colombia, eventos, pendientes, gastos y préstamos",
  icons: { icon: `${base}/icon.png`, apple: `${base}/apple-icon.png` },
  appleWebApp: { capable: true, title: "Calendario CO", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#020617",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pt-[env(safe-area-inset-top)] font-sans">
        {children}
        <Navegacion />
      </body>
    </html>
  );
}
