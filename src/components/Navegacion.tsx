"use client";

import { CalendarDays, Coins, Handshake, SquareCheckBig } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { href: "/", Icono: CalendarDays, texto: "Calendario" },
  { href: "/pendientes", Icono: SquareCheckBig, texto: "Pendientes" },
  { href: "/gastos", Icono: Coins, texto: "Gastos" },
  { href: "/prestamos", Icono: Handshake, texto: "Plata" },
];

export function Navegacion() {
  const ruta = usePathname().replace(/\/$/, "") || "/";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto grid max-w-lg grid-cols-4 rounded-[1.4rem] border border-white/[0.08] bg-[#1b1b1d]/95 px-1 py-1.5 shadow-2xl shadow-black backdrop-blur">
        {SECCIONES.map(({ href, Icono, texto }) => {
          const activa = ruta === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 pt-1 text-[11px] transition ${
                activa ? "text-neon" : "text-slate-300 hover:text-white"
              }`}
            >
              <Icono size={20} strokeWidth={1.6} />
              {texto}
              <span className={`h-[2px] w-7 rounded-full ${activa ? "bg-neon" : "bg-transparent"}`} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
