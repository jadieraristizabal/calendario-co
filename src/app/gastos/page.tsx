"use client";

import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { fechaLarga, MESES, type ClaveFecha } from "@/lib/fechas";
import { escribirPesos, gastos, leerPesos, pesos } from "@/lib/finanzas";
import { Coins } from "lucide-react";
import { Seccion, Vacio } from "@/components/Seccion";

export default function PaginaGastos() {
  return <Seccion titulo="Gastos" icono={<Coins size={34} />}>{(hoy) => <Gastos hoy={hoy} />}</Seccion>;
}

function Gastos({ hoy }: { hoy: ClaveFecha }) {
  const lista = gastos.useLista();
  const [filtro, setFiltro] = useState<string | null>(null);

  // Total por actividad, de mayor a menor
  const porActividad = new Map<string, { total: number; cantidad: number }>();
  for (const g of lista) {
    const a = porActividad.get(g.actividad) ?? { total: 0, cantidad: 0 };
    porActividad.set(g.actividad, { total: a.total + g.valor, cantidad: a.cantidad + 1 });
  }
  const actividades = [...porActividad].sort((a, b) => b[1].total - a[1].total);
  const total = lista.reduce((t, g) => t + g.valor, 0);
  const mesActual = hoy.slice(0, 7);
  const delMes = lista.filter((g) => g.fecha.startsWith(mesActual)).reduce((t, g) => t + g.valor, 0);

  const visibles = lista
    .filter((g) => !filtro || g.actividad === filtro)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta">
          <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">Total invertido</p>
          <p className="titulo mt-1 text-[clamp(1.6rem,7vw,2.25rem)] leading-none text-neon">{pesos(total)}</p>
        </div>
        <div className="tarjeta">
          <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">{MESES[Number(hoy.slice(5, 7)) - 1]}</p>
          <p className="titulo mt-1 text-[clamp(1.6rem,7vw,2.25rem)] leading-none">{pesos(delMes)}</p>
        </div>
      </div>

      <NuevoGasto hoy={hoy} actividades={actividades.map(([a]) => a)} actividadInicial={filtro} />

      {actividades.length > 0 && (
        <section className="tarjeta">
          <h2 className="mb-3 font-titulo text-lg font-bold tracking-wide uppercase">Por actividad</h2>
          <ul className="space-y-3">
            {actividades.map(([nombre, a]) => (
              <li key={nombre}>
                <button
                  onClick={() => setFiltro(filtro === nombre ? null : nombre)}
                  className={`corte w-full p-2 text-left transition [--c:8px] ${
                    filtro === nombre ? "bg-neon/10 ring-1 ring-neon" : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium">{nombre}</span>
                    <span className="text-xs text-slate-500">{a.cantidad} {a.cantidad === 1 ? "gasto" : "gastos"}</span>
                    <span className="ml-auto font-semibold">{pesos(a.total)}</span>
                  </div>
                  <div className="inclinado mt-1.5 h-2 overflow-hidden bg-white/10 [--i:4px]">
                    <div className="h-full bg-gradient-to-r from-morado to-neon" style={{ width: `${(a.total / total) * 100}%` }} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tarjeta">
        <div className="mb-2 flex items-center">
          <h2 className="font-titulo text-lg font-bold tracking-wide uppercase">{filtro ?? "Todos los gastos"}</h2>
          {filtro && (
            <button className="ml-auto text-xs text-neon" onClick={() => setFiltro(null)}>
              Ver todos
            </button>
          )}
        </div>
        {visibles.length === 0 ? (
          <Vacio>Aún no has anotado gastos.</Vacio>
        ) : (
          <ul className="divide-y divide-white/5">
            {visibles.map((g) => (
              <li key={g.id} className="flex items-center gap-3 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{g.concepto}</span>
                  <span className="block text-xs text-slate-500 first-letter:uppercase">
                    {!filtro && `${g.actividad} · `}
                    {fechaLarga(g.fecha, !g.fecha.startsWith(hoy.slice(0, 4)))}
                  </span>
                </span>
                <span className="font-semibold">{pesos(g.valor)}</span>
                <button
                  className="px-1 text-slate-600 hover:text-red-400"
                  onClick={() => confirm(`¿Borrar "${g.concepto}"?`) && gastos.borrar(g.id)}
                  aria-label="Borrar"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function NuevoGasto(props: { hoy: ClaveFecha; actividades: string[]; actividadInicial: string | null }) {
  const [actividad, setActividad] = useState(props.actividadInicial ?? props.actividades[0] ?? "");
  const [concepto, setConcepto] = useState("");
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(props.hoy);
  const [abierto, setAbierto] = useState(false);

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    gastos.guardar({
      id: nuevoId(),
      actividad: actividad.trim(),
      concepto: concepto.trim(),
      valor: leerPesos(valor),
      fecha,
    });
    setConcepto("");
    setValor("");
  }

  if (!abierto) {
    return (
      <button className="boton-principal w-full" onClick={() => setAbierto(true)}>
        + Anotar gasto
      </button>
    );
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-2">
      <input
        className="campo"
        placeholder="Actividad (ej. Carro de carreras)"
        list="actividades"
        value={actividad}
        onChange={(e) => setActividad(e.target.value)}
        required
      />
      <datalist id="actividades">
        {props.actividades.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      <input
        className="campo"
        placeholder="¿En qué? (ej. Llantas, gasolina, inscripción)"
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
      <div className="flex gap-2">
        <button type="button" className="boton-suave" onClick={() => setAbierto(false)}>
          Cerrar
        </button>
        <button className="boton-principal flex-1" disabled={!leerPesos(valor)}>
          Guardar gasto
        </button>
      </div>
    </form>
  );
}
