"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { fechaLarga, MESES, type ClaveFecha } from "@/lib/fechas";
import {
  escribirPesos,
  ingresos,
  leerPesos,
  pesos,
  type Ingreso,
} from "@/lib/finanzas";
import { Vacio } from "./Seccion";

const FUENTES_BASE = ["Parqueadero", "Sueldo", "Negocio", "Familia"];

function iconoFuente(nombre: string) {
  const n = nombre.toLowerCase();
  if (/parque/.test(n)) return "🅿️";
  if (/sueldo|salario|n[oó]mina|trabajo/.test(n)) return "💼";
  if (/negocio|venta/.test(n)) return "🏪";
  if (/famil|mam[aá]|pap[aá]|herman/.test(n)) return "👨‍👩‍👧";
  if (/carro|carrera|premio/.test(n)) return "🏎️";
  if (/arriendo|renta/.test(n)) return "🏠";
  return "💰";
}

const nombreMes = (mes: string) =>
  `${MESES[Number(mes.slice(5, 7)) - 1]} ${mes.slice(0, 4)}`;
const suma = (l: Ingreso[]) => l.reduce((t, i) => t + i.valor, 0);

/** Plata que entra: parqueadero, sueldo, negocios... */
export function Ingresos({ hoy }: { hoy: ClaveFecha }) {
  const lista = ingresos.useLista();
  const mes = hoy.slice(0, 7);
  const anio = hoy.slice(0, 4);
  const delAnio = lista.filter((i) => i.fecha.startsWith(anio));

  // Total del año por fuente
  const porFuente = new Map<string, number>();
  for (const i of delAnio)
    porFuente.set(i.fuente, (porFuente.get(i.fuente) ?? 0) + i.valor);
  const fuentes = [...porFuente].sort((a, b) => b[1] - a[1]);

  // Historial agrupado por mes, lo más reciente primero
  const ordenados = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const meses = [...new Set(ordenados.map((i) => i.fecha.slice(0, 7)))];

  return (
    <>
      <div className="tarjeta">
        <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">
          Te entró este mes
        </p>
        <p className="titulo mt-1 text-5xl leading-none text-neon">
          {pesos(suma(lista.filter((i) => i.fecha.startsWith(mes))))}
        </p>
        <p className="mt-2 text-sm text-slate-300">
          En {anio}:{" "}
          <span className="font-semibold text-white">
            {pesos(suma(delAnio))}
          </span>
        </p>
        {fuentes.length > 0 && (
          <ul className="mt-3 space-y-1 border-t border-white/10 pt-3 text-sm">
            {fuentes.map(([fuente, valor]) => (
              <li key={fuente} className="flex">
                <span className="text-slate-300">
                  {iconoFuente(fuente)} {fuente}
                </span>
                <span className="ml-auto font-medium">{pesos(valor)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <NuevoIngreso
        hoy={hoy}
        usadas={[...new Set(lista.map((i) => i.fuente))]}
      />

      {lista.length === 0 ? (
        <Vacio>Aún no has anotado ingresos.</Vacio>
      ) : (
        meses.map((m) => {
          const items = ordenados.filter((i) => i.fecha.startsWith(m));
          return (
            <section key={m} className="tarjeta space-y-1">
              <div className="mb-2 flex items-baseline">
                <h3 className="titulo text-xl first-letter:uppercase">
                  {nombreMes(m)}
                </h3>
                <span className="ml-auto font-titulo font-bold text-neon">
                  {pesos(suma(items))}
                </span>
              </div>
              <ul className="divide-y divide-white/10">
                {items.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 py-2">
                    <span className="text-2xl">{iconoFuente(i.fuente)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {i.concepto ? `${i.fuente} · ${i.concepto}` : i.fuente}
                      </span>
                      <span className="block text-xs text-slate-400 first-letter:uppercase">
                        {fechaLarga(i.fecha)}
                      </span>
                    </span>
                    <span className="font-semibold text-neon">
                      +{pesos(i.valor)}
                    </span>
                    <button
                      className="p-1 text-slate-500 hover:text-red-400"
                      aria-label="Borrar"
                      onClick={() =>
                        confirm(`¿Borrar este ingreso de ${pesos(i.valor)}?`) &&
                        ingresos.borrar(i.id)
                      }
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}

function NuevoIngreso({ hoy, usadas }: { hoy: ClaveFecha; usadas: string[] }) {
  const [abierto, setAbierto] = useState(false);
  const [fuente, setFuente] = useState(FUENTES_BASE[0]);
  const [otra, setOtra] = useState<string | null>(null);
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(hoy);
  const [concepto, setConcepto] = useState("");
  const [guardado, setGuardado] = useState("");

  const opciones = [...new Set([...FUENTES_BASE, ...usadas])];
  const fuenteFinal = (otra ?? fuente).trim();

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    ingresos.guardar({
      id: nuevoId(),
      fuente: fuenteFinal,
      concepto: concepto.trim(),
      valor: leerPesos(valor),
      fecha,
    });
    setGuardado(`Guardado: ${pesos(leerPesos(valor))} de ${fuenteFinal}`);
    setValor("");
    setConcepto("");
    if (otra !== null) {
      setFuente(fuenteFinal);
      setOtra(null);
    }
  }

  if (!abierto) {
    return (
      <button
        className="boton-principal w-full"
        onClick={() => setAbierto(true)}
      >
        + Anotar ingreso
      </button>
    );
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-3">
      <p className="text-sm text-slate-400">¿De dónde entró la plata?</p>
      <div className="flex flex-wrap gap-2">
        {opciones.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFuente(f);
              setOtra(null);
            }}
            className={`inclinado border px-3 py-1.5 font-titulo text-sm font-semibold uppercase ${
              otra === null && fuente === f
                ? "border-neon bg-neon text-black"
                : "border-white/15 text-slate-300"
            }`}
          >
            {iconoFuente(f)} {f}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOtra("")}
          className={`inclinado border px-3 py-1.5 font-titulo text-sm font-semibold uppercase ${
            otra !== null
              ? "border-neon bg-neon text-black"
              : "border-white/15 text-slate-300"
          }`}
        >
          + Otra
        </button>
      </div>
      {otra !== null && (
        <input
          className="campo"
          placeholder="Nombre (ej. Arriendo)"
          value={otra}
          onChange={(e) => setOtra(e.target.value)}
          autoFocus
          required
        />
      )}
      <div className="grid grid-cols-2 gap-2">
        <input
          className="campo"
          placeholder="$ Valor"
          inputMode="numeric"
          value={valor}
          onChange={(e) => {
            setValor(escribirPesos(e.target.value));
            setGuardado("");
          }}
          required
        />
        <input
          className="campo"
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value || hoy)}
        />
      </div>
      <input
        className="campo"
        placeholder="Nota (opcional)"
        value={concepto}
        onChange={(e) => setConcepto(e.target.value)}
      />
      {guardado && <p className="text-sm text-neon">✓ {guardado}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          className="boton-suave"
          onClick={() => setAbierto(false)}
        >
          Cerrar
        </button>
        <button
          className="boton-principal flex-1"
          disabled={!leerPesos(valor) || !fuenteFinal}
        >
          Guardar ingreso
        </button>
      </div>
    </form>
  );
}
