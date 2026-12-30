"use client";

import {
  Bike,
  Cake,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plane,
  Plus,
  Trophy,
  X,
} from "lucide-react";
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
  eventos as almacenEventos,
  eventosDelDia,
  proximasFechas,
  type Categoria,
  type Evento,
} from "@/lib/eventos";
import {
  pendientes as almacenPendientes,
  type Pendiente,
} from "@/lib/finanzas";
import { useHoy } from "@/lib/hoy";
import { FormEvento } from "./FormEvento";
import { Opciones } from "./Opciones";
import { Cuenta } from "./Cuenta";
import { BanderaCuadros, Logo } from "./Logo";

export function Calendario() {
  const hoy = useHoy();
  if (!hoy) return <div className="flex-1" />;
  return <CalendarioCliente hoy={hoy} />;
}

const mesCorto = (clave: ClaveFecha) =>
  MESES[Number(clave.slice(5, 7)) - 1].slice(0, 3);
const diaCorto = (clave: ClaveFecha) => {
  const d = fechaLarga(clave).split(" ")[0];
  return d.charAt(0).toUpperCase() + d.slice(1, 3);
};

const AZUL = "#4a9eff";
const COBRE = "#e3956a";
const VERDE = "#34c759";

/** Figura y color de cada tipo de evento (sobrio, en línea). */
function IconoEvento({
  categoria,
  size = 22,
}: {
  categoria: Categoria;
  size?: number;
}) {
  const props = { size, strokeWidth: 1.6 };
  switch (categoria) {
    case "carros":
      return <BanderaCuadros className="h-4 w-5" />;
    case "futbol":
      return <Trophy {...props} />;
    case "viaje":
      return <Plane {...props} />;
    case "bici":
      return <Bike {...props} />;
    case "cumple":
      return <Cake {...props} />;
    case "pareja":
      return <Heart {...props} fill={COBRE} color={COBRE} />;
    default:
      return <CalendarDays {...props} />;
  }
}
const colorEvento = (c: Categoria) =>
  c === "pareja" ? COBRE : c === "carros" ? "#ff453a" : AZUL;

function CalendarioCliente({ hoy }: { hoy: ClaveFecha }) {
  const eventos = almacenEventos.useLista();
  const pendientes = almacenPendientes.useLista();
  const [anio, setAnio] = useState(() => Number(hoy.slice(0, 4)));
  const [mes, setMes] = useState(() => Number(hoy.slice(5, 7)) - 1);
  const [seleccion, setSeleccion] = useState<ClaveFecha>(hoy);
  const [editando, setEditando] = useState<Evento | ClaveFecha | null>(null);
  const [verFestivos, setVerFestivos] = useState(false);
  const [listaAbierta, setListaAbierta] = useState(false);
  const [diaAbierto, setDiaAbierto] = useState<ClaveFecha | null>(null);

  // Solo las semanas que tienen días de este mes
  const semanas = useMemo(
    () =>
      semanasDelMes(anio, mes).filter((s) =>
        s.some((d) => d.getMonth() === mes),
      ),
    [anio, mes],
  );
  const festivos = useMemo(
    () => mapaFestivos(anio - 1, anio, anio + 1),
    [anio],
  );
  const enEsteMes =
    anio === Number(hoy.slice(0, 4)) && mes === Number(hoy.slice(5, 7)) - 1;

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

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-32 sm:px-6">
      {/* ---------- Encabezado ---------- */}
      <header className="relative mb-5 overflow-hidden border-b border-white/10 pb-4">
        <Logo />
        <h1 className="mt-2 text-[1.6rem] leading-tight font-light tracking-wide">
          Mi Calendario
        </h1>
        <p className="mt-1 text-[10px] tracking-[0.3em] text-slate-300 uppercase">
          Negocio · Personal · Competencia
        </p>
        {/* Franjas diagonales en la esquina */}
        <span
          className="pointer-events-none absolute -right-6 bottom-0 h-24 w-28"
          aria-hidden
        >
          <span className="absolute right-12 bottom-[-20px] h-36 w-6 rotate-[40deg] bg-white/[0.06]" />
          <span className="absolute right-4 bottom-[-20px] h-36 w-[3px] rotate-[40deg] bg-neon" />
        </span>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ---------- Mes ---------- */}
        <section className="min-w-0">
          <div className="flex items-center">
            <button
              className="p-2 text-slate-200 transition hover:text-neon"
              onClick={() => moverMes(-1)}
              aria-label="Mes anterior"
            >
              <ChevronLeft size={26} strokeWidth={1.6} />
            </button>
            <div className="flex-1 text-center">
              <h2 className="font-serif text-[1.9rem] leading-none font-semibold capitalize">
                {MESES[mes]} {anio}
              </h2>
              <span className="mx-auto mt-2 block h-[3px] w-14 rounded-full bg-neon" />
            </div>
            <button
              className="p-2 text-slate-200 transition hover:text-neon"
              onClick={() => moverMes(1)}
              aria-label="Mes siguiente"
            >
              <ChevronRight size={26} strokeWidth={1.6} />
            </button>
          </div>
          <div className="h-7 text-center">
            {!enEsteMes && (
              <button
                className="mt-1.5 text-xs tracking-[0.2em] text-neon uppercase"
                onClick={() => irA(hoy, false)}
              >
                Volver a hoy
              </button>
            )}
          </div>

          <div className="grid grid-cols-7 pb-1 text-center text-[13px] tracking-wider text-slate-300 uppercase">
            {DIAS_CORTOS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1.5">
            {semanas.flat().map((d) => {
              const clave = aClave(d);
              if (d.getMonth() !== mes) return <span key={clave} />;
              const festivo = festivos.get(clave);
              const delDia = eventosDelDia(eventos, clave);
              const esHoy = clave === hoy;
              const carrera = delDia.some((e) => e.categoria === "carros");
              const pareja = delDia.some((e) => e.categoria === "pareja");
              const otros = delDia.filter(
                (e) => e.categoria !== "carros" && e.categoria !== "pareja",
              ).length;
              return (
                <button
                  key={clave}
                  onClick={() => {
                    setSeleccion(clave);
                    setDiaAbierto(clave);
                  }}
                  title={festivo}
                  className={`mx-auto flex h-[2.9rem] w-full max-w-[2.9rem] flex-col items-center justify-start rounded-xl pt-1 transition sm:h-20 sm:max-w-none ${
                    festivo ? "bg-festivo-fondo" : carrera ? "bg-carrera-fondo" : "hover:bg-white/5"
                  } ${esHoy ? "ring-[1.5px] ring-neon" : seleccion === clave ? "ring-1 ring-white/25" : ""}`}
                >
                  <span
                    className={`font-serif text-[1.2rem] leading-6 font-semibold ${festivo ? "text-white" : ""}`}
                  >
                    {d.getDate()}
                  </span>
                  <span className="flex h-3 items-center gap-1">
                    {festivo && (
                      <span className="h-[7px] w-[7px] rounded-full bg-festivo" />
                    )}
                    {carrera && (
                      <BanderaCuadros className="h-3.5 w-[1.15rem] text-white" />
                    )}
                    {pareja && <Heart size={11} fill={COBRE} color={COBRE} />}
                    {otros > 0 && (
                      <span
                        className="h-[7px] w-[7px] rounded-full"
                        style={{ background: AZUL }}
                      />
                    )}
                  </span>
                  {festivo && (
                    <span className="hidden max-w-full truncate px-1 text-[10px] text-green-200 sm:block">
                      {festivo}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Convenciones */}
          <div className="mt-3 flex items-center justify-between gap-2 border-y border-white/10 py-2.5 text-[11px] text-slate-200">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-festivo" /> Festivo
            </span>
            <span className="h-4 w-px bg-white/15" />
            <span className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: AZUL }}
              />{" "}
              Compromiso
            </span>
            <span className="h-4 w-px bg-white/15" />
            <span className="flex items-center gap-1.5">
              <span className="flex h-4 w-5 items-center justify-center rounded bg-carrera-fondo"><BanderaCuadros className="h-3 w-3.5 text-white" /></span> Carrera
            </span>
            <span className="h-4 w-px bg-white/15" />
            <span className="flex items-center gap-1.5">
              <Heart size={12} fill={COBRE} color={COBRE} /> Pareja
            </span>
          </div>
        </section>

        {/* ---------- Próximos / Festivos ---------- */}
        <aside className="min-w-0 space-y-4">
          <Cuenta soloSiFalta />

          <div className="flex items-center rounded-xl border border-white/[0.07] bg-panel px-3 py-2.5">
            <button
              className="flex flex-1 items-center gap-2 text-left"
              onClick={() => setListaAbierta(!listaAbierta)}
              aria-expanded={listaAbierta}
            >
              <ChevronDown
                size={18}
                className={`text-neon transition ${listaAbierta ? "" : "-rotate-90"}`}
              />
              <span className="text-[1.05rem] font-medium">
                {verFestivos ? `Festivos ${anio}` : "Próximos eventos"}
              </span>
            </button>
            <button
              className="flex items-center gap-1 text-[13px] text-neon"
              onClick={() => {
                setVerFestivos(!verFestivos);
                setListaAbierta(true);
              }}
            >
              <CalendarDays size={16} strokeWidth={1.6} />
              {verFestivos ? "Próximos" : "Festivos"}
            </button>
          </div>

          {!listaAbierta ? null : verFestivos ? (
            <ul className="space-y-2">
              {festivosDelAnio(anio).map((f) => (
                <li key={f.fecha} className={f.fecha < hoy ? "opacity-40" : ""}>
                  <Fila
                    fecha={f.fecha}
                    titulo={f.nombre}
                    festivo
                    onClick={() => irA(f.fecha)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Proximos
              hoy={hoy}
              eventos={eventos}
              onElegir={irA}
              onNuevo={() => setEditando(hoy)}
            />
          )}

          <Opciones />
        </aside>
      </div>

      {/* Botón flotante para agregar */}
      <button
        onClick={() => setEditando(seleccion)}
        className="fixed right-5 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 grid h-12 w-12 place-items-center rounded-full bg-neon text-[#1d130c] shadow-lg shadow-black/50 transition active:scale-95 lg:hidden"
        aria-label="Agregar evento"
      >
        <Plus size={24} strokeWidth={2.2} />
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

/** Renglón tipo tarjeta: fecha a la izquierda, raya de color, figura, nombre y detalle. */
function Fila(props: {
  fecha: ClaveFecha;
  titulo: string;
  detalle?: string;
  evento?: Evento;
  festivo?: boolean;
  onClick: () => void;
}) {
  const { evento: e } = props;
  const carrera = e?.categoria === "carros";
  return (
    <button
      onClick={props.onClick}
      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition hover:brightness-110 ${
        props.festivo
          ? "border-[#2c6e3d] bg-[#16371f]"
          : "border-white/[0.07] bg-panel"
      }`}
    >
      <span className="w-11 shrink-0 text-[13px] leading-tight">
        <span className="block text-[11px] text-slate-400">
          {diaCorto(props.fecha)}
        </span>
        <span className="block font-semibold whitespace-nowrap">
          {Number(props.fecha.slice(8))} {mesCorto(props.fecha)}
        </span>
      </span>
      <span
        className="h-8 w-[2px] shrink-0 rounded-full"
        style={{
          background: props.festivo
            ? VERDE
            : e
              ? colorEvento(e.categoria)
              : AZUL,
        }}
      />
      {e && (
        <span className="grid w-6 shrink-0 place-items-center text-slate-200">
          <IconoEvento categoria={e.categoria} size={18} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">
          {props.titulo}
        </span>
        {props.detalle && (
          <span className="block truncate text-[12px] text-slate-400">
            {props.detalle}
          </span>
        )}
      </span>
      {carrera && (
        <span className="shrink-0 rounded-lg bg-[#1e3a52] px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-sky-200 uppercase">
          Carrera
        </span>
      )}
    </button>
  );
}

/** Lo que viene (eventos y festivos). Muestra unos pocos y se despliega hacia abajo. */
function Proximos(props: {
  hoy: ClaveFecha;
  eventos: Evento[];
  onElegir: (fecha: ClaveFecha) => void;
  onNuevo: () => void;
}) {
  const anio = Number(props.hoy.slice(0, 4));
  const deEventos = proximasFechas(props.eventos, props.hoy, 20).map((p) => ({
    ...p,
    festivo: undefined,
  }));
  const deFestivos = [...festivosDelAnio(anio), ...festivosDelAnio(anio + 1)]
    .filter((f) => f.fecha >= props.hoy)
    .slice(0, 4)
    .map((f) => ({ evento: undefined, fecha: f.fecha, festivo: f.nombre }));
  const lista = [...deEventos, ...deFestivos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 20);
  const visibles = lista;

  if (deEventos.length === 0 && lista.length === 0) {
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
    <div className="space-y-2">
      <ul className="space-y-2">
        {visibles.map(({ evento: e, fecha, festivo }) => {
          if (!e) {
            return (
              <li key={`f-${fecha}`}>
                <Fila
                  fecha={fecha}
                  titulo={festivo!}
                  festivo
                  onClick={() => props.onElegir(fecha)}
                />
              </li>
            );
          }
          const faltan = diasEntre(props.hoy, fecha);
          const cuando =
            faltan <= 0 ? "Hoy" : faltan === 1 ? "Mañana" : `En ${faltan} días`;
          const detalle = [
            e.notas || cuando,
            e.repetir === "mes"
              ? "cada mes"
              : e.repetir === "anio"
                ? "cada año"
                : "",
            !e.repetir && e.fin !== e.inicio
              ? `hasta el ${Number(e.fin.slice(8))} ${mesCorto(e.fin)}`
              : "",
            e.hora,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={`${e.id}-${fecha}`}>
              <Fila
                fecha={fecha}
                titulo={e.titulo}
                detalle={detalle}
                evento={e}
                onClick={() => props.onElegir(fecha)}
              />
            </li>
          );
        })}
      </ul>
    </div>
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
        className="tarjeta max-h-[85dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-b-none pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-b-[1.25rem]"
      >
        <div className="flex items-start gap-3 pt-1">
          <h3 className="min-w-0 flex-1 font-serif text-[1.6rem] leading-none font-semibold first-letter:uppercase">
            {texto}
          </h3>
          <button
            onClick={props.onNuevo}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-neon text-[#1d130c] transition hover:brightness-110"
            aria-label="Agregar evento"
          >
            <Plus size={22} strokeWidth={2.2} />
          </button>
          <button
            onClick={props.onCerrar}
            className="boton-icono shrink-0"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
        <span className="block h-[3px] w-12 rounded-full bg-neon" />

        {props.festivo && (
          <p className="flex items-center gap-2 rounded-xl border border-[#2c6e3d] bg-[#16371f] px-3 py-2 font-medium text-green-100">
            <span className="h-2.5 w-2.5 rounded-full bg-festivo" /> Festivo en
            Colombia · {props.festivo}
          </p>
        )}

        {props.eventos.length === 0 ? (
          <p className="py-6 text-center text-slate-400">
            No hay eventos este día.
          </p>
        ) : (
          <ul className="space-y-2">
            {props.eventos.map((e) => (
              <li key={e.id}>
                <Fila
                  fecha={props.fecha}
                  titulo={e.titulo}
                  detalle={[
                    e.hora,
                    e.notas,
                    e.repetir === "mes"
                      ? "cada mes"
                      : e.repetir === "anio"
                        ? "cada año"
                        : "",
                    !e.repetir && e.fin !== e.inicio
                      ? `${fechaLarga(e.inicio)} → ${fechaLarga(e.fin)}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  evento={e}
                  onClick={() => props.onEditar(e)}
                />
              </li>
            ))}
          </ul>
        )}

        {props.pendientes.length > 0 && (
          <div>
            <p className="mb-1 text-xs tracking-[0.2em] text-slate-400 uppercase">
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
