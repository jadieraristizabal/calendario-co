"use client";

import { useState } from "react";
import type { ClaveFecha } from "@/lib/fechas";
import { nuevoId } from "@/lib/almacen";
import { CATEGORIAS, eventos, type Categoria, type Evento } from "@/lib/eventos";

export function FormEvento(props: { inicial: Evento | null; fecha: ClaveFecha; onCerrar: () => void }) {
  const [e, setE] = useState<Evento>(
    props.inicial ?? {
      id: nuevoId(),
      titulo: "",
      categoria: "futbol",
      inicio: props.fecha,
      fin: props.fecha,
      hora: "",
      notas: "",
    },
  );
  const [variosDias, setVariosDias] = useState(e.fin !== e.inicio);
  const cambiar = (cambios: Partial<Evento>) => setE((prev) => ({ ...prev, ...cambios }));

  function guardar(ev: React.FormEvent) {
    ev.preventDefault();
    const fin = variosDias && e.fin > e.inicio ? e.fin : e.inicio;
    const repetir = variosDias ? undefined : e.repetir;
    eventos.guardar({ ...e, titulo: e.titulo.trim(), notas: e.notas.trim(), fin, repetir });
    props.onCerrar();
  }

  function borrar() {
    if (confirm(`¿Borrar "${e.titulo}"?`)) {
      eventos.borrar(e.id);
      props.onCerrar();
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={props.onCerrar}
    >
      <form
        onSubmit={guardar}
        onClick={(ev) => ev.stopPropagation()}
        className="tarjeta max-h-[92dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-b-none pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-b-2xl"
      >
        <div className="flex items-center">
          <h2 className="titulo text-3xl">{props.inicial ? "Editar evento" : "Nuevo evento"}</h2>
          <button type="button" onClick={props.onCerrar} className="boton-icono ml-auto" aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(CATEGORIAS) as Categoria[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => cambiar({ categoria: c })}
              className={`corte border py-2 text-center font-titulo text-xs font-semibold uppercase transition [--c:8px] ${
                e.categoria === c
                  ? "border-neon bg-neon/10 text-neon"
                  : "border-white/10 text-slate-400 hover:border-white/20"
              }`}
            >
              <span className="block text-2xl">{CATEGORIAS[c].icono}</span>
              {CATEGORIAS[c].nombre}
            </button>
          ))}
        </div>

        <input
          className="campo"
          placeholder="¿Qué es? Ej: Nacional vs Millonarios"
          value={e.titulo}
          onChange={(ev) => cambiar({ titulo: ev.target.value })}
          autoFocus={!props.inicial}
          required
        />

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-slate-400">
            {variosDias ? "Desde" : "Fecha"}
            <input
              className="campo mt-1"
              type="date"
              value={e.inicio}
              onChange={(ev) => ev.target.value && cambiar({ inicio: ev.target.value })}
              required
            />
          </label>
          {variosDias ? (
            <label className="text-xs text-slate-400">
              Hasta
              <input
                className="campo mt-1"
                type="date"
                min={e.inicio}
                value={e.fin < e.inicio ? e.inicio : e.fin}
                onChange={(ev) => ev.target.value && cambiar({ fin: ev.target.value })}
              />
            </label>
          ) : (
            <label className="text-xs text-slate-400">
              Hora (opcional)
              <input
                className="campo mt-1"
                type="time"
                value={e.hora}
                onChange={(ev) => cambiar({ hora: ev.target.value })}
              />
            </label>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            className="h-4 w-4 accent-neon"
            checked={variosDias}
            onChange={(ev) => {
              setVariosDias(ev.target.checked);
              if (ev.target.checked) cambiar({ hora: "" });
            }}
          />
          Dura varios días (ej. un viaje)
        </label>

        {!variosDias && (
          <div className="flex items-center gap-2 text-sm text-slate-300">
            Repetir
            {(
              [
                [undefined, "No"],
                ["mes", "Cada mes"],
                ["anio", "Cada año"],
              ] as const
            ).map(([valor, texto]) => (
              <button
                key={texto}
                type="button"
                onClick={() => cambiar({ repetir: valor })}
                className={`inclinado border px-3 py-1 font-titulo text-xs font-semibold uppercase ${
                  e.repetir === valor ? "border-neon bg-neon text-black" : "border-white/15 text-slate-400"
                }`}
              >
                {texto}
              </button>
            ))}
          </div>
        )}

        <textarea
          className="campo min-h-20"
          placeholder="Notas (lugar, con quién, etc.)"
          value={e.notas}
          onChange={(ev) => cambiar({ notas: ev.target.value })}
        />

        <div className="flex gap-2">
          {props.inicial && (
            <button type="button" onClick={borrar} className="boton-suave text-red-400">
              Borrar
            </button>
          )}
          <button className="boton-principal flex-1">Guardar</button>
        </div>
      </form>
    </div>
  );
}
