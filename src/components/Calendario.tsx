"use client";

import { useMemo, useState } from "react";
import {
  aClave,
  DIAS_CORTOS,
  diasEntre,
  fechaLarga,
  MESES,
  semanasDelMes,
  type ClaveFecha,
} from "@/lib/fechas";
import { festivosDelAnio, mapaFestivos } from "@/lib/festivos";
import { CATEGORIAS, eventos as almacenEventos, eventosDelDia, type Evento } from "@/lib/eventos";
import { pendientes as almacenPendientes, type Pendiente } from "@/lib/finanzas";
import { useHoy } from "@/lib/hoy";
import { FormEvento } from "./FormEvento";
import { Opciones } from "./Opciones";

export function Calendario() {
  const hoy = useHoy();
  if (!hoy) return <div className="flex-1" />;
  return <CalendarioCliente hoy={hoy} />;
}

function CalendarioCliente({ hoy }: { hoy: ClaveFecha }) {
  const eventos = almacenEventos.useLista();
  const pendientes = almacenPendientes.useLista();
  const [anio, setAnio] = useState(() => Number(hoy.slice(0, 4)));
  const [mes, setMes] = useState(() => Number(hoy.slice(5, 7)) - 1);
  const [seleccion, setSeleccion] = useState<ClaveFecha>(hoy);
  const [editando, setEditando] = useState<Evento | ClaveFecha | null>(null);
  const [pestana, setPestana] = useState<"festivos" | "proximos">("proximos");
  const [diaAbierto, setDiaAbierto] = useState<ClaveFecha | null>(null);

  const semanas = useMemo(() => semanasDelMes(anio, mes), [anio, mes]);
  const festivos = useMemo(() => mapaFestivos(anio - 1, anio, anio + 1), [anio]);

  /** Lleva el calendario al mes de la fecha y (si abrir) muestra el día encima. */
  function irA(fecha: ClaveFecha, abrir = true) {
    setAnio(Number(fecha.slice(0, 4)));
    setMes(Number(fecha.slice(5, 7)) - 1);
    setSeleccion(fecha);
    if (abrir) setDiaAbierto(fecha);
  }

  function moverMes(delta: number) {
    const d = new Date(anio, mes + delta, 1);
    setAnio(d.getFullYear());
    setMes(d.getMonth());
  }

  const anioHoy = Number(hoy.slice(0, 4));
  const proximoFestivo = [...festivosDelAnio(anioHoy), ...festivosDelAnio(anioHoy + 1)].find(
    (f) => f.fecha >= hoy,
  )!;
  const faltan = diasEntre(hoy, proximoFestivo.fecha);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-3 pt-4 pb-28 sm:px-6">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold">
          Calendario <span className="text-amber-400">CO</span>
        </h1>
        <button
          onClick={() => irA(proximoFestivo.fecha)}
          className="ml-auto rounded-full bg-red-500/10 px-3 py-1.5 text-left text-sm text-red-300 transition hover:bg-red-500/20"
        >
          🇨🇴 Próximo festivo:{" "}
          <b>{faltan === 0 ? "¡hoy!" : faltan === 1 ? "mañana" : `en ${faltan} días`}</b>
          <span className="hidden sm:inline"> · {proximoFestivo.nombre}</span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------- Mes ---------- */}
        <section className="tarjeta min-w-0 p-2 sm:p-4">
          <div className="mb-3 flex items-center gap-2 px-1">
            <h2 className="text-2xl font-semibold capitalize">
              {MESES[mes]} <span className="font-normal text-slate-500">{anio}</span>
            </h2>
            <div className="ml-auto flex gap-1">
              <button className="boton-icono" onClick={() => moverMes(-1)} aria-label="Mes anterior">
                ‹
              </button>
              <button className="boton-suave" onClick={() => irA(hoy, false)}>
                Hoy
              </button>
              <button className="boton-icono" onClick={() => moverMes(1)} aria-label="Mes siguiente">
                ›
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-500">
            {DIAS_CORTOS.map((d, i) => (
              <div key={d} className={`pb-2 ${i === 6 ? "text-red-400/80" : ""}`}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl bg-white/5">
            {semanas.flat().map((d) => {
              const clave = aClave(d);
              const festivo = festivos.get(clave);
              const delDia = eventosDelDia(eventos, clave);
              const fueraDelMes = d.getMonth() !== mes;
              const rojo = festivo || d.getDay() === 0;
              return (
                <button
                  key={clave}
                  onClick={() => {
                    setSeleccion(clave);
                    setDiaAbierto(clave);
                  }}
                  className={`flex min-h-16 flex-col items-stretch gap-0.5 p-1 text-left transition sm:min-h-24 sm:p-1.5 ${
                    seleccion === clave ? "bg-amber-400/15" : "bg-slate-900 hover:bg-slate-800"
                  } ${fueraDelMes ? "opacity-35" : ""}`}
                >
                  <span
                    className={`grid h-6 w-6 place-items-center self-center rounded-full text-sm sm:self-start ${
                      clave === hoy
                        ? "bg-amber-400 font-bold text-slate-950"
                        : rojo
                          ? "font-semibold text-red-400"
                          : ""
                    }`}
                  >
                    {d.getDate()}
                  </span>
                  {festivo && (
                    <span className="hidden truncate text-[10px] leading-tight text-red-300 sm:block">
                      {festivo}
                    </span>
                  )}
                  {/* Celular: la figura de cada evento. Pantalla grande: figura y nombre */}
                  {delDia.length > 0 && (
                    <span className="flex flex-wrap justify-center text-[17px] leading-5 sm:hidden">
                      {delDia.slice(0, delDia.length > 3 ? 2 : 3).map((e) => (
                        <span key={e.id}>{CATEGORIAS[e.categoria].icono}</span>
                      ))}
                      {delDia.length > 3 && (
                        <span className="text-[10px] leading-5 text-slate-400">+{delDia.length - 2}</span>
                      )}
                    </span>
                  )}
                  {delDia.slice(0, 3).map((e) => (
                    <span
                      key={e.id}
                      className={`hidden truncate rounded px-1 text-[11px] leading-4 text-white sm:block ${CATEGORIAS[e.categoria].color}`}
                    >
                      {CATEGORIAS[e.categoria].icono} {e.titulo}
                    </span>
                  ))}
                  {delDia.length > 3 && (
                    <span className="hidden text-[10px] text-slate-400 sm:block">+{delDia.length - 3} más</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* ---------- Panel lateral ---------- */}
        <aside className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1 text-sm">
            {(
              [
                ["proximos", "Próximos"],
                ["festivos", `Festivos ${anio}`],
              ] as const
            ).map(([p, texto]) => (
              <button
                key={p}
                onClick={() => setPestana(p)}
                className={`rounded-lg py-2 transition ${
                  pestana === p ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {texto}
              </button>
            ))}
          </div>

          {pestana === "proximos" && (
            <Proximos hoy={hoy} eventos={eventos} onElegir={irA} onNuevo={() => setEditando(hoy)} />
          )}

          {pestana === "festivos" && (
            <section className="tarjeta">
              <ul className="divide-y divide-white/5">
                {festivosDelAnio(anio).map((f) => (
                  <li key={f.fecha}>
                    <button
                      onClick={() => irA(f.fecha)}
                      className={`flex w-full items-center gap-3 py-2 text-left transition hover:text-amber-300 ${
                        f.fecha < hoy ? "opacity-40" : ""
                      }`}
                    >
                      <span className="w-12 shrink-0 text-center">
                        <span className="block text-lg leading-5 font-bold text-red-400">
                          {Number(f.fecha.slice(8))}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase">
                          {MESES[Number(f.fecha.slice(5, 7)) - 1].slice(0, 3)}
                        </span>
                      </span>
                      <span className="text-sm">
                        {f.nombre}
                        <span className="block text-xs text-slate-500 first-letter:uppercase">
                          {fechaLarga(f.fecha).split(" ")[0]}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Opciones />
        </aside>
      </div>

      {/* Botón flotante para agregar */}
      <button
        onClick={() => setEditando(seleccion)}
        className="fixed right-5 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 grid h-14 w-14 place-items-center rounded-full bg-amber-400 text-3xl text-slate-950 shadow-xl shadow-amber-400/20 transition hover:scale-105 lg:hidden"
        aria-label="Agregar evento"
      >
        +
      </button>

      {diaAbierto && (
        <PanelDia
          fecha={diaAbierto}
          festivo={festivos.get(diaAbierto) ?? mapaFestivos(Number(diaAbierto.slice(0, 4))).get(diaAbierto)}
          eventos={eventosDelDia(eventos, diaAbierto)}
          pendientes={pendientes.filter((p) => p.fecha === diaAbierto)}
          onNuevo={() => setEditando(diaAbierto)}
          onEditar={setEditando}
          onCerrar={() => setDiaAbierto(null)}
        />
      )}

      {editando && (
        <FormEvento
          inicial={typeof editando === "string" ? null : editando}
          fecha={typeof editando === "string" ? editando : editando.inicio}
          onCerrar={() => setEditando(null)}
        />
      )}
    </main>
  );
}

function PanelDia(props: {
  fecha: ClaveFecha;
  festivo?: string;
  eventos: Evento[];
  pendientes: Pendiente[];
  onNuevo: () => void;
  onEditar: (e: Evento) => void;
  onCerrar: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={props.onCerrar}
    >
    <section
      onClick={(ev) => ev.stopPropagation()}
      className="tarjeta max-h-[85dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-b-none pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-b-2xl"
    >
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold first-letter:uppercase">{fechaLarga(props.fecha, true)}</h3>
        <button onClick={props.onCerrar} className="boton-icono ml-auto shrink-0" aria-label="Cerrar">
          ✕
        </button>
      </div>
      {props.festivo && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">🇨🇴 Festivo · {props.festivo}</p>
      )}
      {props.eventos.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">No hay eventos este día.</p>
      ) : (
        <ul className="space-y-2">
          {props.eventos.map((e) => (
            <li key={e.id}>
              <TarjetaEvento evento={e} onClick={() => props.onEditar(e)} />
            </li>
          ))}
        </ul>
      )}
      {props.pendientes.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-slate-500 uppercase">Pendientes</p>
          <ul className="space-y-1">
            {props.pendientes.map((p) => (
              <li key={p.id}>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-amber-400"
                    checked={p.hecho}
                    onChange={() => almacenPendientes.guardar({ ...p, hecho: !p.hecho })}
                  />
                  <span className={p.hecho ? "text-slate-500 line-through" : ""}>
                    {p.tipo === "comprar" ? "🛒" : "✅"} {p.texto}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button className="boton-principal w-full" onClick={props.onNuevo}>
        + Agregar evento
      </button>
    </section>
    </div>
  );
}

function Proximos(props: {
  hoy: ClaveFecha;
  eventos: Evento[];
  onElegir: (fecha: ClaveFecha) => void;
  onNuevo: () => void;
}) {
  const proximos = props.eventos
    .filter((e) => e.fin >= props.hoy)
    .sort((a, b) => a.inicio.localeCompare(b.inicio) || (a.hora || "99").localeCompare(b.hora || "99"))
    .slice(0, 10);
  return (
    <section className="tarjeta space-y-2">
      {proximos.length === 0 ? (
        <div className="space-y-3 py-4 text-center text-sm text-slate-500">
          <p>No tienes eventos próximos.</p>
          <button className="boton-principal" onClick={props.onNuevo}>
            + Agregar el primero
          </button>
        </div>
      ) : (
        proximos.map((e) => {
          const faltan = diasEntre(props.hoy, e.inicio);
          return (
            <div key={e.id}>
              <p className="mb-1 text-xs text-slate-500">
                {faltan <= 0 ? "Hoy" : faltan === 1 ? "Mañana" : `En ${faltan} días`}
              </p>
              <TarjetaEvento evento={e} onClick={() => props.onElegir(e.inicio < props.hoy ? props.hoy : e.inicio)} />
            </div>
          );
        })
      )}
    </section>
  );
}

function TarjetaEvento({ evento: e, onClick }: { evento: Evento; onClick: () => void }) {
  const cat = CATEGORIAS[e.categoria];
  const varios = e.fin !== e.inicio;
  return (
    <button
      onClick={onClick}
      className="flex w-full items-start gap-3 rounded-xl bg-white/5 p-3 text-left transition hover:bg-white/10"
    >
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg ${cat.color}`}>{cat.icono}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{e.titulo}</span>
        <span className="block text-xs text-slate-400 first-letter:uppercase">
          {varios ? `${fechaLarga(e.inicio)} → ${fechaLarga(e.fin)}` : fechaLarga(e.inicio)}
          {e.hora && ` · ${e.hora}`}
        </span>
        {e.notas && <span className="mt-1 block text-xs whitespace-pre-line text-slate-500">{e.notas}</span>}
      </span>
    </button>
  );
}
