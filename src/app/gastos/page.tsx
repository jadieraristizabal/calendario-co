"use client";

import { Coins, Plus, X } from "lucide-react";
import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { fechaLarga, MESES, type ClaveFecha } from "@/lib/fechas";
import { escribirPesos, gastos, leerPesos, pesos, type Gasto } from "@/lib/finanzas";
import { Seccion, Vacio } from "@/components/Seccion";

export default function PaginaGastos() {
  return <Seccion titulo="Gastos" icono={<Coins size={34} />}>{(hoy) => <Gastos hoy={hoy} />}</Seccion>;
}

/** Grupos que siempre aparecen, aunque todavía no tengan gastos. */
const GRUPOS_BASE = ["Casa", "Carro", "Viaje", "Bici"];

/** Figura de cada grupo según su nombre. */
function iconoGrupo(nombre: string) {
  const n = nombre.toLowerCase();
  if (/casa|hogar|apto|apartamento|arriendo|servicio/.test(n)) return "🏠";
  if (/carro|auto|carrera|moto|gasolina|taller/.test(n)) return "🏎️";
  if (/viaje|vacaci|paseo|vuelo|hotel/.test(n)) return "✈️";
  if (/bici|cicl/.test(n)) return "🚴";
  if (/comida|mercado|super|restaurante/.test(n)) return "🛒";
  if (/f[uú]tbol|partido|deporte|gym|gimnasio/.test(n)) return "⚽";
  if (/salud|m[eé]dic|droguer/.test(n)) return "💊";
  if (/finca|campo/.test(n)) return "🌳";
  return "💸";
}

type Resumen = { nombre: string; total: number; cantidad: number; delMes: number };

function resumirGrupos(lista: Gasto[], mesActual: string): Resumen[] {
  const mapa = new Map<string, Resumen>(GRUPOS_BASE.map((n) => [n, { nombre: n, total: 0, cantidad: 0, delMes: 0 }]));
  for (const g of lista) {
    const r = mapa.get(g.actividad) ?? { nombre: g.actividad, total: 0, cantidad: 0, delMes: 0 };
    r.total += g.valor;
    r.cantidad += 1;
    if (g.fecha.startsWith(mesActual)) r.delMes += g.valor;
    mapa.set(g.actividad, r);
  }
  // Primero los que tienen más plata; los vacíos al final en su orden fijo
  return [...mapa.values()].sort((a, b) => b.total - a.total);
}

function Gastos({ hoy }: { hoy: ClaveFecha }) {
  const lista = gastos.useLista();
  const [filtro, setFiltro] = useState<string | null>(null);
  const [anotando, setAnotando] = useState(false);

  const mesActual = hoy.slice(0, 7);
  const grupos = resumirGrupos(lista, mesActual);
  const elegido = grupos.find((g) => g.nombre === filtro);
  const total = elegido ? elegido.total : lista.reduce((t, g) => t + g.valor, 0);
  const delMes = elegido
    ? elegido.delMes
    : lista.filter((g) => g.fecha.startsWith(mesActual)).reduce((t, g) => t + g.valor, 0);

  const visibles = lista
    .filter((g) => !filtro || g.actividad === filtro)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta">
          <p className="truncate font-titulo font-semibold tracking-wide text-slate-300 uppercase">
            {elegido ? `Total ${elegido.nombre}` : "Total invertido"}
          </p>
          <p className="titulo mt-1 text-[clamp(1.6rem,7vw,2.25rem)] leading-none text-neon">{pesos(total)}</p>
        </div>
        <div className="tarjeta">
          <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">
            {MESES[Number(hoy.slice(5, 7)) - 1]}
          </p>
          <p className="titulo mt-1 text-[clamp(1.6rem,7vw,2.25rem)] leading-none">{pesos(delMes)}</p>
        </div>
      </div>

      {/* ---------- Grupos ---------- */}
      <section>
        <div className="mb-2 flex items-center">
          <h2 className="font-titulo text-lg font-bold tracking-wide uppercase">Grupos</h2>
          {filtro && (
            <button className="ml-auto font-titulo font-semibold text-neon uppercase" onClick={() => setFiltro(null)}>
              Ver todos
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {grupos.map((g) => {
            const activo = filtro === g.nombre;
            return (
              <button
                key={g.nombre}
                onClick={() => setFiltro(activo ? null : g.nombre)}
                className={`corte flex items-center gap-3 border p-3 text-left transition [--c:12px] ${
                  activo
                    ? "border-neon bg-neon text-black"
                    : "border-white/10 bg-[linear-gradient(135deg,#14111d_45%,rgb(139_44_245/0.4))] hover:border-neon/60"
                }`}
              >
                <span className="text-3xl">{iconoGrupo(g.nombre)}</span>
                <span className="min-w-0">
                  <span className="titulo block truncate text-xl leading-6">{g.nombre}</span>
                  <span className={`block font-titulo text-lg leading-5 font-bold ${activo ? "" : "text-neon"}`}>
                    {pesos(g.total)}
                  </span>
                  <span className={`block text-xs ${activo ? "text-black/70" : "text-slate-400"}`}>
                    {g.cantidad === 0 ? "Sin gastos" : `${g.cantidad} ${g.cantidad === 1 ? "gasto" : "gastos"}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {anotando ? (
        <NuevoGasto
          hoy={hoy}
          grupos={grupos.map((g) => g.nombre)}
          grupoInicial={filtro ?? grupos[0].nombre}
          onCerrar={() => setAnotando(false)}
        />
      ) : (
        <button className="boton-principal w-full" onClick={() => setAnotando(true)}>
          + Anotar gasto{filtro ? ` en ${filtro}` : ""}
        </button>
      )}

      {/* ---------- Lista ---------- */}
      <section className="tarjeta">
        <h2 className="mb-2 flex items-center gap-2 font-titulo text-lg font-bold tracking-wide uppercase">
          {elegido && <span>{iconoGrupo(elegido.nombre)}</span>}
          {filtro ? `Gastos de ${filtro}` : "Todos los gastos"}
        </h2>
        {visibles.length === 0 ? (
          <Vacio>{filtro ? `Aún no hay gastos en ${filtro}.` : "Aún no has anotado gastos."}</Vacio>
        ) : (
          <ul className="divide-y divide-white/10">
            {visibles.map((g) => (
              <li key={g.id} className="flex items-center gap-3 py-2.5">
                {!filtro && <span className="text-xl">{iconoGrupo(g.actividad)}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{g.concepto}</span>
                  <span className="block text-xs text-slate-400 first-letter:uppercase">
                    {!filtro && `${g.actividad} · `}
                    {fechaLarga(g.fecha, !g.fecha.startsWith(hoy.slice(0, 4)))}
                  </span>
                </span>
                <span className="font-titulo text-lg font-bold">{pesos(g.valor)}</span>
                <button
                  className="px-1 text-slate-500 hover:text-red-400"
                  onClick={() => confirm(`¿Borrar "${g.concepto}"?`) && gastos.borrar(g.id)}
                  aria-label="Borrar"
                >
                  <X size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function NuevoGasto(props: { hoy: ClaveFecha; grupos: string[]; grupoInicial: string; onCerrar: () => void }) {
  const [grupo, setGrupo] = useState(props.grupoInicial);
  const [grupoNuevo, setGrupoNuevo] = useState<string | null>(null); // texto del grupo nuevo, si se está creando
  const [concepto, setConcepto] = useState("");
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(props.hoy);
  const [guardados, setGuardados] = useState(0);

  const actividad = (grupoNuevo ?? grupo).trim();

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!actividad) return;
    gastos.guardar({ id: nuevoId(), actividad, concepto: concepto.trim(), valor: leerPesos(valor), fecha });
    // Queda abierto y en el mismo grupo, para anotar varios seguidos
    if (grupoNuevo !== null) {
      setGrupo(actividad);
      setGrupoNuevo(null);
    }
    setConcepto("");
    setValor("");
    setGuardados((n) => n + 1);
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-3">
      <div className="flex items-center">
        <h2 className="titulo text-2xl">Nuevo gasto</h2>
        <button type="button" className="boton-icono ml-auto" onClick={props.onCerrar} aria-label="Cerrar">
          <X size={20} />
        </button>
      </div>

      <div>
        <p className="mb-1.5 font-titulo text-sm font-semibold tracking-wider text-slate-400 uppercase">¿De qué es?</p>
        <div className="grid grid-cols-3 gap-2">
          {props.grupos.map((g) => {
            const activo = grupoNuevo === null && grupo === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGrupo(g);
                  setGrupoNuevo(null);
                }}
                className={`corte border px-1 py-2 text-center transition [--c:8px] ${
                  activo ? "border-neon bg-neon/15 text-neon" : "border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                <span className="block text-2xl">{iconoGrupo(g)}</span>
                <span className="block truncate font-titulo text-sm font-semibold uppercase">{g}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setGrupoNuevo("")}
            className={`corte border border-dashed px-1 py-2 text-center transition [--c:8px] ${
              grupoNuevo !== null ? "border-neon bg-neon/15 text-neon" : "border-white/20 text-slate-400"
            }`}
          >
            <Plus size={24} className="mx-auto" />
            <span className="block font-titulo text-sm font-semibold uppercase">Otro</span>
          </button>
        </div>
        {grupoNuevo !== null && (
          <input
            className="campo mt-2"
            placeholder="Nombre del grupo (ej. Finca, Viaje a Cartagena)"
            value={grupoNuevo}
            onChange={(e) => setGrupoNuevo(e.target.value)}
            autoFocus
            required
          />
        )}
      </div>

      <input
        className="campo"
        placeholder="¿En qué? (ej. Mercado, llantas, hotel)"
        value={concepto}
        onChange={(e) => setConcepto(e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          className="campo"
          placeholder="$ Valor"
          inputMode="numeric"
          value={valor}
          onChange={(e) => setValor(escribirPesos(e.target.value))}
          required
        />
        <input className="campo" type="date" value={fecha} onChange={(e) => setFecha(e.target.value || props.hoy)} />
      </div>
      <button className="boton-principal w-full" disabled={!leerPesos(valor) || !actividad}>
        Guardar en {actividad || "…"}
      </button>
      {guardados > 0 && (
        <p className="text-center text-sm text-neon">
          ✓ {guardados === 1 ? "Gasto guardado" : `${guardados} gastos guardados`}. Puedes anotar otro.
        </p>
      )}
    </form>
  );
}
