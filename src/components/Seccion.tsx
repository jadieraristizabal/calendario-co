"use client";

import type { ClaveFecha } from "@/lib/fechas";
import { useHoy } from "@/lib/hoy";

/** Encabezado y contenedor común de cada sección. Espera a conocer la fecha de hoy (en el navegador). */
export function Seccion(props: {
  titulo: string;
  icono: string;
  children: (hoy: ClaveFecha) => React.ReactNode;
}) {
  const hoy = useHoy();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-3 pt-4 pb-28 sm:px-6">
      <h1 className="text-xl font-bold">
        {props.icono} {props.titulo}
      </h1>
      {hoy && props.children(hoy)}
    </main>
  );
}

export function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-slate-500">{children}</p>;
}
