"use client";

import { CalendarDays, Coins, Handshake, SquareCheckBig } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { href: "/", Icono: CalendarDays, texto: "Calendario" },
  { href: "/pendientes", Icono: SquareCheckBig, texto: "Pendientes" },
  { href: "/gastos", Icono: Coins, texto: "Gastos" },
  { href: "/prestamos", Icono: Handshake, texto: "Préstamos" },
];

export function Navegacion() {
  const ruta = usePathname().replace(/\/$/, "") || "/";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="tarjeta mx-auto grid max-w-lg grid-cols-4 gap-1 p-1.5! shadow-2xl shadow-black">
        {SECCIONES.map(({ href, Icono, texto }) => {
          const activa = ruta === href;
          return (
            <Link
              key={href}
              href={href}
              className={`inclinado flex flex-col items-center gap-0.5 py-2 font-titulo text-[15px] font-semibold transition [--i:12px] ${
                activa ? "bg-neon text-black" : "text-slate-200 hover:text-neon"
              }`}
            >
              <Icono size={24} strokeWidth={activa ? 2.5 : 2} />
              {texto}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
