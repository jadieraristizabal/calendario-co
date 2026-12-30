"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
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
import {
  CATEGORIAS,
  eventos as almacenEventos,
  eventosDelDia,
  proximasFechas,
  type Evento,
} from "@/lib/eventos";
import {
  pendientes as almacenPendientes,
  type Pendiente,
} from "@/lib/finanzas";
import { useHoy } from "@/lib/hoy";
import { Bandera } from "./Bandera";
import { FormEvento } from "./FormEvento";
import { Opciones } from "./Opciones";
import { Cuenta } from "./Cuenta";

export function Calendario() {
  const hoy = useHoy();
  if (!hoy) return <div className="flex-1" />;
  return <CalendarioCliente hoy={hoy} />;
}

const mesCorto = (clave: ClaveFecha) =>
  MESES[Number(clave.slice(5, 7)) - 1].slice(0, 3);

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
  const festivos = useMemo(
    () => mapaFestivos(anio - 1, anio, anio + 1),
    [anio],
  );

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
  const proximoFestivo = [
    ...festivosDelAnio(anioHoy),
    ...festivosDelAnio(anioHoy + 1),
  ].find((f) => f.fecha >= hoy)!;
  const faltan = diasEntre(hoy, proximoFestivo.fecha);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-3 pt-4 pb-32 sm:px-6">
      {/* ---------- Encabezado ---------- */}
      <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="flex items-center gap-2 font-titulo text-2xl font-bold">
          <Bandera className="h-4 w-7" />
          Calendario <span className="text-neon">CO</span>
        </h1>
        <span className="hidden h-6 w-px bg-white/20 min-[400px]:block" />
        <button
          onClick={() => irA(proximoFestivo.fecha)}
          className="inclinado flex items-center gap-2 bg-neon/90 p-px transition hover:bg-neon"
          title={proximoFestivo.nombre}
        >
          <span className="inclinado flex items-center gap-2 bg-fondo px-4 py-1.5 font-titulo text-sm font-semibold">
            <CalendarDays size={16} className="text-neon" />
            Próximo festivo ·{" "}
            {faltan === 0
              ? "hoy"
              : faltan === 1
                ? "mañana"
                : `${Number(proximoFestivo.fecha.slice(8))} ${mesCorto(proximoFestivo.fecha)}`}
          </span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------- Mes ---------- */}
        <section className="min-w-0">
          <div className="mb-4 flex items-end gap-3">
            <div className="min-w-0">
              <h2 className="titulo truncate text-[clamp(2.75rem,13vw,4rem)] leading-[0.9]">
                {MESES[mes]}
              </h2>
              <p className="titulo text-4xl leading-none text-neon">{anio}</p>
            </div>
            <div className="ml-auto flex shrink-0 items-stretch pb-1">
              <button
                className="inclinado border-0 bg-white/10 px-4 py-2 transition hover:text-neon"
                onClick={() => moverMes(-1)}
                aria-label="Mes anterior"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                className="inclinado -mx-1 bg-neon px-5 py-2 font-titulo text-xl font-bold text-black"
                onClick={() => irA(hoy, false)}
              >
                Hoy
              </button>
              <button
                className="inclinado bg-white/10 px-4 py-2 transition hover:text-neon"
                onClick={() => moverMes(1)}
                aria-label="Mes siguiente"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          </div>

          <div className="relative">
            {/* Adorno: línea neón en L y rayitas */}
            <span className="pointer-events-none absolute -top-2 -left-2 h-28 w-5 border-t-[3px] border-l-[3px] border-neon [clip-path:polygon(0_0,100%_0,100%_6px,6px_6px,6px_100%,0_100%)]" />
            <span className="pointer-events-none absolute -top-5 left-24 font-titulo text-xl font-black tracking-[-0.2em] text-morado/80 italic">
              {"////"}
            </span>

            <div className="tarjeta p-2! sm:p-3!">
              <div className="grid grid-cols-7 pb-2 text-center font-titulo text-base font-semibold tracking-wide uppercase">
                {DIAS_CORTOS.map((d, i) => (
                  <div
                    key={d}
                    className={i === 6 ? "text-festivo" : "text-slate-200"}
                  >
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-px border border-white/15 bg-white/15">
                {semanas.flat().map((d) => {
                  const clave = aClave(d);
                  const festivo = festivos.get(clave);
                  const delDia = eventosDelDia(eventos, clave);
                  const fueraDelMes = d.getMonth() !== mes;
                  const esHoy = clave === hoy;
                  const resaltado = festivo || d.getDay() === 0;
                  return (
                    <button
                      key={clave}
                      onClick={() => {
                        setSeleccion(clave);
                        setDiaAbierto(clave);
                      }}
                      className={`relative flex min-h-[4.25rem] flex-col items-stretch gap-0.5 p-1 transition sm:min-h-24 sm:p-1.5 ${
                        esHoy
                          ? "bg-neon text-black"
                          : "bg-[#0a090f] hover:bg-[#17131f]"
                      } ${seleccion === clave && !esHoy ? "outline-2 -outline-offset-2 outline-neon/70" : ""} ${
                        fueraDelMes ? "[&>*]:opacity-30" : ""
                      }`}
                    >
                      <span
                        className={`self-center font-titulo text-2xl leading-7 font-bold sm:self-start sm:text-xl ${
                          esHoy ? "" : resaltado ? "text-festivo" : ""
                        }`}
                      >
                        {d.getDate()}
                      </span>
                      {/* Franja de festivo */}
                      {festivo && (
                        <span
                          className={`absolute inset-x-0 top-0 h-1 ${esHoy ? "bg-black/60" : "bg-festivo"}`}
                        />
                      )}
                      {festivo && (
                        <span
                          className={`hidden truncate text-left text-[10px] leading-tight sm:block ${esHoy ? "" : "text-festivo"}`}
                        >
                          {festivo}
                        </span>
                      )}
                      {/* Celular: la figura de cada evento. Pantalla grande: figura y nombre */}
                      {delDia.length > 0 && (
                        <span className="flex flex-wrap justify-center text-[17px] leading-5 sm:hidden">
                          {delDia
                            .slice(0, delDia.length > 3 ? 2 : 3)
                            .map((e) => (
                              <span key={e.id}>
                                {CATEGORIAS[e.categoria].icono}
                              </span>
                            ))}
                          {delDia.length > 3 && (
                            <span className="font-titulo text-xs leading-5 font-bold opacity-70">
                              +{delDia.length - 2}
                            </span>
                          )}
                        </span>
                      )}
                      {delDia.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={`hidden truncate px-1 text-left text-[11px] leading-4 text-white sm:block ${CATEGORIAS[e.categoria].color}`}
                        >
                          {CATEGORIAS[e.categoria].icono} {e.titulo}
                        </span>
                      ))}
                      {delDia.length > 3 && (
                        <span className="hidden text-left text-[10px] opacity-60 sm:block">
                          +{delDia.length - 3} más
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Próximos / Festivos ---------- */}
        <aside className="min-w-0 space-y-4">
          <Cuenta soloSiFalta />
          <div className="pestanas" role="tablist">
            {(
              [
                ["proximos", "Próximos"],
                ["festivos", `Festivos ${anio}`],
              ] as const
            ).map(([p, texto]) => (
              <button
                key={p}
                role="tab"
                aria-selected={pestana === p}
                onClick={() => setPestana(p)}
                className="pestana"
              >
                {texto}
              </button>
            ))}
          </div>

          {pestana === "proximos" && (
            <Proximos
              hoy={hoy}
              eventos={eventos}
              onElegir={irA}
              onNuevo={() => setEditando(hoy)}
            />
          )}

          {pestana === "festivos" && (
            <section className="tarjeta">
              <ul className="divide-y divide-white/10">
                {festivosDelAnio(anio).map((f) => (
                  <li key={f.fecha}>
                    <button
                      onClick={() => irA(f.fecha)}
                      className={`flex w-full items-center gap-3 py-2.5 text-left transition hover:text-neon ${
                        f.fecha < hoy ? "opacity-40" : ""
                      }`}
                    >
                      <span className="w-12 shrink-0 text-center">
                        <span className="block font-titulo text-2xl leading-6 font-bold text-festivo">
                          {Number(f.fecha.slice(8))}
                        </span>
                        <span className="font-titulo text-xs font-semibold text-slate-400 uppercase">
                          {mesCorto(f.fecha)}
                        </span>
                      </span>
                      <span>
                        <span className="block font-semibold">{f.nombre}</span>
                        <span className="block text-xs text-slate-400 first-letter:uppercase">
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
        className="corte fixed right-4 bottom-[calc(6.25rem+env(safe-area-inset-bottom))] z-20 grid h-14 w-14 place-items-center bg-neon text-black shadow-xl transition [--c:12px] active:scale-95 lg:hidden"
        aria-label="Agregar evento"
      >
        <Plus size={30} strokeWidth={2.75} />
      </button>

      {diaAbierto && (
        <PanelDia
          fecha={diaAbierto}
          festivo={
            festivos.get(diaAbierto) ??
            mapaFestivos(Number(diaAbierto.slice(0, 4))).get(diaAbierto)
          }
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

/** Ventana que se abre encima del calendario al tocar un día. */
function PanelDia(props: {
  fecha: ClaveFecha;
  festivo?: string;
  eventos: Evento[];
  pendientes: Pendiente[];
  onNuevo: () => void;
  onEditar: (e: Evento) => void;
  onCerrar: () => void;
}) {
  // "sábado 27 de febrero" (con el año solo si no es el actual)
  const texto = fechaLarga(
    props.fecha,
    props.fecha.slice(0, 4) !== String(new Date().getFullYear()),
  );
  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={props.onCerrar}
    >
      <section
        onClick={(ev) => ev.stopPropagation()}
        className="tarjeta max-h-[85dvh] w-full max-w-md space-y-4 overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-start gap-3 pt-1">
          <span className="mt-2 h-5 w-3 shrink-0 -skew-x-[25deg] bg-neon" />
          <h3 className="titulo min-w-0 flex-1 text-[1.9rem] leading-none">
            {texto}
          </h3>
          <button
            onClick={props.onNuevo}
            className="grid h-11 w-11 shrink-0 place-items-center border-2 border-neon text-neon transition hover:bg-neon hover:text-black"
            aria-label="Agregar evento"
          >
            <Plus size={26} strokeWidth={2.5} />
          </button>
          <button
            onClick={props.onCerrar}
            className="boton-icono shrink-0"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        {props.festivo && (
          <p className="corte flex items-center gap-2 bg-festivo/15 px-3 py-2 font-semibold text-festivo [--c:8px]">
            <Bandera /> Festivo · {props.festivo}
          </p>
        )}

        {props.eventos.length === 0 ? (
          <p className="py-6 text-center text-slate-400">
            No hay eventos este día.
          </p>
        ) : (
          <ul className="relative space-y-3 pl-9">
            {/* Línea de tiempo */}
            {props.eventos.length > 1 && (
              <span
                className="absolute top-8 bottom-8 left-[13px] w-[3px] bg-neon"
                aria-hidden
              />
            )}
            {props.eventos.map((e) => (
              <li key={e.id} className="relative">
                <span
                  className="absolute top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full border-[3px] border-neon bg-fondo"
                  style={{ left: "-31px" }}
                  aria-hidden
                />
                <TarjetaEvento evento={e} onClick={() => props.onEditar(e)} />
              </li>
            ))}
          </ul>
        )}

        {props.pendientes.length > 0 && (
          <div>
            <p className="mb-1 font-titulo text-sm font-semibold tracking-wider text-slate-400 uppercase">
              Pendientes
            </p>
            <ul className="space-y-1.5">
              {props.pendientes.map((p) => (
                <li key={p.id}>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-neon"
                      checked={p.hecho}
                      onChange={() =>
                        almacenPendientes.guardar({ ...p, hecho: !p.hecho })
                      }
                    />
                    <span
                      className={p.hecho ? "text-slate-500 line-through" : ""}
                    >
                      {p.tipo === "comprar" ? "🛒" : "✅"} {p.texto}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

/** Lista compacta (igual que la de festivos) con lo que viene. */
function Proximos(props: {
  hoy: ClaveFecha;
  eventos: Evento[];
  onElegir: (fecha: ClaveFecha) => void;
  onNuevo: () => void;
}) {
  const proximos = proximasFechas(props.eventos, props.hoy, 15);
  if (proximos.length === 0) {
    return (
      <section className="tarjeta space-y-3 py-6 text-center text-slate-400">
        <p>No tienes eventos próximos.</p>
        <button className="boton-principal" onClick={props.onNuevo}>
          + Agregar el primero
        </button>
      </section>
    );
  }
  return (
    <section className="tarjeta">
      <ul className="divide-y divide-white/10">
        {proximos.map(({ evento: e, fecha }) => {
          const faltan = diasEntre(props.hoy, fecha);
          const cuando =
            faltan <= 0 ? "Hoy" : faltan === 1 ? "Mañana" : `En ${faltan} días`;
          const extra = [
            e.repetir === "mes"
              ? "cada mes"
              : e.repetir === "anio"
                ? "cada año"
                : "",
            !e.repetir && e.fin !== e.inicio
              ? `hasta el ${Number(e.fin.slice(8))} ${mesCorto(e.fin)}`
              : "",
            e.hora,
          ].filter(Boolean);
          return (
            <li key={e.id}>
              <button
                onClick={() => props.onElegir(fecha)}
                className="flex w-full items-center gap-3 py-2.5 text-left transition hover:text-neon"
              >
                <span className="w-12 shrink-0 text-center">
                  <span className="block font-titulo text-2xl leading-6 font-bold text-neon">
                    {Number(fecha.slice(8))}
                  </span>
                  <span className="font-titulo text-xs font-semibold text-slate-400 uppercase">
                    {mesCorto(fecha)}
                  </span>
                </span>
                <span className="text-2xl">
                  {CATEGORIAS[e.categoria].icono}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {e.titulo}
                  </span>
                  <span className="block truncate text-xs text-slate-400">
                    <span className="font-semibold text-neon">{cuando}</span>
                    {extra.length > 0 && ` · ${extra.join(" · ")}`}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TarjetaEvento(props: {
  evento: Evento;
  fecha?: ClaveFecha;
  onClick: () => void;
  conFecha?: boolean;
}) {
  const { evento: e, onClick, conFecha } = props;
  const cat = CATEGORIAS[e.categoria];
  const varios = !e.repetir && e.fin !== e.inicio;
  const detalle = [
    conFecha || varios
      ? varios
        ? `${fechaLarga(e.inicio)} → ${fechaLarga(e.fin)}`
        : fechaLarga(props.fecha ?? e.inicio)
      : "",
    e.hora,
    e.repetir === "mes" ? "cada mes" : e.repetir === "anio" ? "cada año" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <button
      onClick={onClick}
      className="corte flex w-full items-center border border-white/10 bg-[linear-gradient(90deg,#14111d_35%,rgb(139_44_245/0.55))] text-left transition [--c:14px] hover:brightness-125"
    >
      <span className="grid h-16 w-16 shrink-0 place-items-center text-3xl">
        {cat.icono}
      </span>
      <span className="h-9 w-px shrink-0 bg-white/25" />
      <span className="min-w-0 flex-1 px-4 py-2">
        <span className="block truncate text-lg leading-6 font-semibold">
          {e.titulo}
        </span>
        {detalle && (
          <span className="block text-sm text-slate-300 first-letter:uppercase">
            {detalle}
          </span>
        )}
        {e.notas && (
          <span className="mt-0.5 block truncate text-xs text-slate-400">
            {e.notas}
          </span>
        )}
      </span>
    </button>
  );
}
