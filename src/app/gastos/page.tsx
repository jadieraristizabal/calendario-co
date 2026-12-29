"use client";

import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { fechaLarga, MESES, type ClaveFecha } from "@/lib/fechas";
import { escribirPesos, gastos, leerPesos, pesos } from "@/lib/finanzas";
import { Seccion, Vacio } from "@/components/Seccion";

export default function PaginaGastos() {
  return <Seccion titulo="Gastos" icono="💰">{(hoy) => <Gastos hoy={hoy} />}</Seccion>;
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
          <p className="text-xs text-slate-400">Total invertido</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">{pesos(total)}</p>
        </div>
        <div className="tarjeta">
          <p className="text-xs text-slate-400 first-letter:uppercase">{MESES[Number(hoy.slice(5, 7)) - 1]}</p>
          <p className="mt-1 text-2xl font-bold">{pesos(delMes)}</p>
        </div>
      </div>

      <NuevoGasto hoy={hoy} actividades={actividades.map(([a]) => a)} actividadInicial={filtro} />

      {actividades.length > 0 && (
        <section className="tarjeta">
          <h2 className="mb-3 text-sm font-medium text-slate-400 uppercase">Por actividad</h2>
          <ul className="space-y-3">
            {actividades.map(([nombre, a]) => (
              <li key={nombre}>
                <button
                  onClick={() => setFiltro(filtro === nombre ? null : nombre)}
                  className={`w-full rounded-xl p-2 text-left transition ${
                    filtro === nombre ? "bg-amber-400/10 ring-1 ring-amber-400" : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium">{nombre}</span>
                    <span className="text-xs text-slate-500">{a.cantidad} gastos</span>
                    <span className="ml-auto font-semibold">{pesos(a.total)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${(a.total / total) * 100}%` }} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tarjeta">
        <div className="mb-2 flex items-center">
          <h2 className="text-sm font-medium text-slate-400 uppercase">{filtro ?? "Todos los gastos"}</h2>
          {filtro && (
            <button className="ml-auto text-xs text-amber-300" onClick={() => setFiltro(null)}>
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
