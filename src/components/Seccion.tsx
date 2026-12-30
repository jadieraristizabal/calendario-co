"use client";

import type { ClaveFecha } from "@/lib/fechas";
import { useHoy } from "@/lib/hoy";
import { Logo } from "./Logo";

/** Encabezado y contenedor común de cada sección. Espera a conocer la fecha de hoy (en el navegador). */
export function Seccion(props: {
  titulo: string;
  icono: React.ReactNode;
  children: (hoy: ClaveFecha) => React.ReactNode;
}) {
  const hoy = useHoy();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-3 pt-5 pb-32 sm:px-6">
      <div className="border-b border-white/10 pb-3">
        <Logo className="h-3 w-11" />
        <div className="mt-2 flex items-center gap-3">
          <h1 className="titulo flex-1 text-[2.6rem] leading-none">{props.titulo}</h1>
          <span className="text-neon [&_svg]:h-7 [&_svg]:w-7 [&_svg]:stroke-[1.6]">{props.icono}</span>
        </div>
      </div>
      {hoy && props.children(hoy)}
    </main>
  );
}

export function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-slate-400">{children}</p>;
}
