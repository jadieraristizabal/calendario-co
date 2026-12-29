"use client";

import type { ClaveFecha } from "@/lib/fechas";
import { useHoy } from "@/lib/hoy";

/** Encabezado y contenedor común de cada sección. Espera a conocer la fecha de hoy (en el navegador). */
export function Seccion(props: {
  titulo: string;
  icono: React.ReactNode;
  children: (hoy: ClaveFecha) => React.ReactNode;
}) {
  const hoy = useHoy();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-3 pt-5 pb-32 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="h-8 w-3.5 -skew-x-[25deg] bg-neon" />
        <h1 className="titulo flex-1 text-5xl leading-none">{props.titulo}</h1>
        <span className="text-neon">{props.icono}</span>
      </div>
      {hoy && props.children(hoy)}
    </main>
  );
}

export function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-slate-400">{children}</p>;
}
