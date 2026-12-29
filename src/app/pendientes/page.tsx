"use client";

import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { aClave, deClave, fechaLarga, sumarDias, type ClaveFecha } from "@/lib/fechas";
import { pendientes, type Pendiente } from "@/lib/finanzas";
import { SquareCheckBig } from "lucide-react";
import { Seccion, Vacio } from "@/components/Seccion";

export default function PaginaPendientes() {
  return <Seccion titulo="Pendientes" icono={<SquareCheckBig size={34} />}>{(hoy) => <Pendientes hoy={hoy} />}</Seccion>;
}

const manana = (hoy: ClaveFecha) => aClave(sumarDias(deClave(hoy), 1));

function Pendientes({ hoy }: { hoy: ClaveFecha }) {
  const lista = pendientes.useLista();
  const [dia, setDia] = useState<"hoy" | "manana">("hoy");
  const fecha = dia === "hoy" ? hoy : manana(hoy);

  // En "Hoy" también aparecen los atrasados: lo de días anteriores que no se hizo
  const delDia = lista.filter((p) => p.fecha === fecha || (dia === "hoy" && p.fecha < hoy && !p.hecho));
  const porHacer = delDia.filter((p) => !p.hecho);
  const hechos = delDia.filter((p) => p.hecho);
  const cuenta = (f: ClaveFecha, conAtrasados: boolean) =>
    lista.filter((p) => !p.hecho && (p.fecha === f || (conAtrasados && p.fecha < f))).length;

  return (
    <>
      <div className="pestanas" role="tablist">
        {(
          [
            ["hoy", "Hoy", cuenta(hoy, true)],
            ["manana", "Mañana", cuenta(manana(hoy), false)],
          ] as const
        ).map(([d, texto, n]) => (
          <button
            key={d}
            role="tab"
            aria-selected={dia === d}
            onClick={() => setDia(d)}
            className="pestana"
          >
            {texto}
            {n > 0 && <span className="ml-2 inline-grid h-5 min-w-5 place-items-center rounded-full bg-morado px-1 text-xs text-white">{n}</span>}
          </button>
        ))}
      </div>

      <p className="titulo text-2xl text-neon">{fechaLarga(fecha)}</p>

      <NuevoPendiente fecha={fecha} />

      {(["hacer", "comprar"] as const).map((tipo) => {
        const items = porHacer.filter((p) => p.tipo === tipo);
        if (!items.length) return null;
        return (
          <section key={tipo} className="tarjeta">
            <h2 className="mb-2 font-titulo text-lg font-bold tracking-wide uppercase">
              {tipo === "hacer" ? "✅ Por hacer" : "🛒 Por comprar"}
            </h2>
            <ul className="divide-y divide-white/5">
              {items.map((p) => (
                <Fila key={p.id} p={p} hoy={hoy} />
              ))}
            </ul>
          </section>
        );
      })}

      {porHacer.length === 0 && <Vacio>¡Nada pendiente para {dia === "hoy" ? "hoy" : "mañana"}! 🎉</Vacio>}

      {hechos.length > 0 && (
        <section className="tarjeta">
          <div className="mb-2 flex items-center">
            <h2 className="font-titulo text-lg font-bold tracking-wide text-slate-400 uppercase">Hechos ({hechos.length})</h2>
            <button
              className="ml-auto text-xs text-slate-500 hover:text-red-400"
              onClick={() => hechos.forEach((p) => pendientes.borrar(p.id))}
            >
              Borrar hechos
            </button>
          </div>
          <ul className="divide-y divide-white/5">
            {hechos.map((p) => (
              <Fila key={p.id} p={p} hoy={hoy} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function NuevoPendiente({ fecha }: { fecha: ClaveFecha }) {
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Pendiente["tipo"]>("hacer");

  function agregar(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    pendientes.guardar({ id: nuevoId(), texto: texto.trim(), tipo, fecha, hecho: false });
    setTexto("");
  }

  return (
    <form onSubmit={agregar} className="tarjeta space-y-2">
      <div className="flex gap-2">
        {(["hacer", "comprar"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTipo(t)}
            className={`corte flex-1 border py-2 font-titulo text-base font-semibold uppercase transition [--c:8px] ${
              tipo === t ? "border-neon bg-neon/10 text-neon" : "border-white/10 text-slate-400"
            }`}
          >
            {t === "hacer" ? "✅ Hacer" : "🛒 Comprar"}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="campo"
          placeholder={tipo === "hacer" ? "Ej: Llevar el carro al taller" : "Ej: Aceite para el motor"}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button className="boton-principal px-5 text-xl" aria-label="Agregar" disabled={!texto.trim()}>
          +
        </button>
      </div>
    </form>
  );
}

function Fila({ p, hoy }: { p: Pendiente; hoy: ClaveFecha }) {
  const atrasado = !p.hecho && p.fecha < hoy;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <input
        type="checkbox"
        className="h-5 w-5 shrink-0 accent-neon"
        checked={p.hecho}
        onChange={() => pendientes.guardar({ ...p, hecho: !p.hecho })}
      />
      <span className="min-w-0 flex-1">
        <span className={p.hecho ? "text-slate-500 line-through" : ""}>{p.texto}</span>
        {atrasado && <span className="block text-xs text-red-400">Atrasado · era para el {fechaLarga(p.fecha)}</span>}
      </span>
      {!p.hecho && p.fecha <= hoy && (
        <button
          className="shrink-0 px-2 py-1 font-titulo text-sm font-semibold text-slate-400 hover:bg-white/5"
          onClick={() => pendientes.guardar({ ...p, fecha: manana(hoy) })}
        >
          Mañana →
        </button>
      )}
      <button
        className="shrink-0 px-1 text-slate-600 hover:text-red-400"
        onClick={() => pendientes.borrar(p.id)}
        aria-label="Borrar"
      >
        ✕
      </button>
    </li>
  );
}
