"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { href: "/", icono: "📅", texto: "Calendario" },
  { href: "/pendientes", icono: "✅", texto: "Pendientes" },
  { href: "/gastos", icono: "💰", texto: "Gastos" },
  { href: "/prestamos", icono: "🤝", texto: "Préstamos" },
];

export function Navegacion() {
  const ruta = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-white/5 bg-slate-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {SECCIONES.map((s) => {
          const activa = ruta === s.href;
          return (
            <Link
              key={s.href}
              href={s.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] transition ${
                activa ? "text-amber-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className={`text-xl transition ${activa ? "" : "opacity-60 grayscale"}`}>{s.icono}</span>
              {s.texto}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
