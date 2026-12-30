"use client";

import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { diasEntre, fechaLarga, type ClaveFecha } from "@/lib/fechas";
import { escribirPesos, leerPesos, pesos, prestamos, saldo, type Prestamo } from "@/lib/finanzas";
import { Handshake } from "lucide-react";
import { Negocios } from "@/components/Negocios";
import { Ingresos } from "@/components/Ingresos";
import { Seccion, Vacio } from "@/components/Seccion";

export default function PaginaPlata() {
  return <Seccion titulo="Plata" icono={<Handshake size={34} />}>{(hoy) => <Plata hoy={hoy} />}</Seccion>;
}

/** Préstamos (plata que te deben devolver), negocios (aportes que no se devuelven) e ingresos. */
function Plata({ hoy }: { hoy: ClaveFecha }) {
  // La pestaña se recuerda en la dirección (#negocios) para volver directo
  const [pestana, setPestana] = useState<"prestamos" | "negocios" | "ingresos">(() => {
    const h = window.location.hash;
    return h === "#negocios" ? "negocios" : h === "#ingresos" ? "ingresos" : "prestamos";
  });
  function cambiar(p: typeof pestana) {
    setPestana(p);
    history.replaceState(null, "", p === "prestamos" ? window.location.pathname : `#${p}`);
  }
  return (
    <>
      <div className="pestanas" role="tablist">
        {(
          [
            ["prestamos", "🤝 Préstamos"],
            ["negocios", "💼 Negocios"],
            ["ingresos", "💰 Ingresos"],
          ] as const
        ).map(([p, texto]) => (
          <button key={p} role="tab" aria-selected={pestana === p} onClick={() => cambiar(p)} className="pestana">
            {texto}
          </button>
        ))}
      </div>
      {pestana === "prestamos" ? (
        <Prestamos hoy={hoy} />
      ) : pestana === "negocios" ? (
        <Negocios hoy={hoy} />
      ) : (
        <Ingresos hoy={hoy} />
      )}
    </>
  );
}

function Prestamos({ hoy }: { hoy: ClaveFecha }) {
  const lista = prestamos.useLista();
  const [verPagados, setVerPagados] = useState(false);

  const pendientes = lista.filter((p) => saldo(p) > 0).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const pagados = lista.filter((p) => saldo(p) === 0).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const teDeben = pendientes.reduce((t, p) => t + saldo(p), 0);

  // Cuánto debe cada persona en total
  const porPersona = new Map<string, number>();
  for (const p of pendientes) porPersona.set(p.persona, (porPersona.get(p.persona) ?? 0) + saldo(p));
  const personas = [...porPersona].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <div className="tarjeta">
        <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">Te deben</p>
        <p className="titulo mt-1 text-5xl leading-none text-neon">{pesos(teDeben)}</p>
        {personas.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {personas.map(([persona, valor]) => (
              <li key={persona} className="flex">
                <span className="text-slate-300">{persona}</span>
                <span className="ml-auto font-medium">{pesos(valor)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <NuevoPrestamo hoy={hoy} personas={[...new Set(lista.map((p) => p.persona))]} />

      {pendientes.length === 0 ? (
        <Vacio>Nadie te debe plata. 👌</Vacio>
      ) : (
        <ul className="space-y-3">
          {pendientes.map((p) => (
            <TarjetaPrestamo key={p.id} p={p} hoy={hoy} />
          ))}
        </ul>
      )}

      {pagados.length > 0 && (
        <section>
          <button className="text-sm text-slate-500" onClick={() => setVerPagados(!verPagados)}>
            {verPagados ? "▾" : "▸"} Ya pagados ({pagados.length})
          </button>
          {verPagados && (
            <ul className="mt-3 space-y-3 opacity-60">
              {pagados.map((p) => (
                <TarjetaPrestamo key={p.id} p={p} hoy={hoy} />
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function TarjetaPrestamo({ p, hoy }: { p: Prestamo; hoy: ClaveFecha }) {
  const [abonando, setAbonando] = useState(false);
  const [abono, setAbono] = useState("");
  const debe = saldo(p);
  const dias = diasEntre(p.fecha, hoy);

  function abonar(e: React.FormEvent) {
    e.preventDefault();
    const valor = Math.min(leerPesos(abono), debe);
    if (!valor) return;
    prestamos.guardar({ ...p, abonos: [...p.abonos, { fecha: hoy, valor }] });
    setAbono("");
    setAbonando(false);
  }

  return (
    <li className="tarjeta space-y-2">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="titulo text-2xl leading-7">{p.persona}</p>
          <p className="text-xs text-slate-500 first-letter:uppercase">
            {fechaLarga(p.fecha, true)}
            {debe > 0 && dias > 0 && ` · hace ${dias} ${dias === 1 ? "día" : "días"}`}
          </p>
          {p.nota && <p className="mt-1 text-sm text-slate-400">{p.nota}</p>}
        </div>
        <div className="text-right">
          <p className={`titulo text-2xl ${debe > 0 ? "text-neon" : "text-emerald-400"}`}>
            {debe > 0 ? pesos(debe) : "Pagado ✓"}
          </p>
          {p.abonos.length > 0 && <p className="text-xs text-slate-500">de {pesos(p.valor)}</p>}
        </div>
      </div>

      {p.abonos.length > 0 && (
        <ul className="space-y-0.5 border-l-2 border-emerald-500/30 pl-3 text-xs text-slate-400">
          {p.abonos.map((a, i) => (
            <li key={i}>
              Abonó {pesos(a.valor)} · {fechaLarga(a.fecha)}
            </li>
          ))}
        </ul>
      )}

      {abonando ? (
        <form onSubmit={abonar} className="flex gap-2">
          <input
            className="campo"
            placeholder="$ ¿Cuánto abonó?"
            inputMode="numeric"
            value={abono}
            onChange={(e) => setAbono(escribirPesos(e.target.value))}
            autoFocus
          />
          <button className="boton-principal" disabled={!leerPesos(abono)}>
            OK
          </button>
          <button type="button" className="boton-suave" onClick={() => setAbonando(false)}>
            ✕
          </button>
        </form>
      ) : (
        <div className="flex gap-2 text-sm">
          {debe > 0 && (
            <>
              <button className="boton-suave flex-1" onClick={() => setAbonando(true)}>
                Abonó
              </button>
              <button
                className="boton-suave flex-1 text-emerald-400"
                onClick={() => prestamos.guardar({ ...p, abonos: [...p.abonos, { fecha: hoy, valor: debe }] })}
              >
                Pagó todo
              </button>
            </>
          )}
          <button
            className="boton-suave text-red-400"
            onClick={() => confirm(`¿Borrar el préstamo de ${p.persona}?`) && prestamos.borrar(p.id)}
          >
            Borrar
          </button>
        </div>
      )}
    </li>
  );
}

function NuevoPrestamo({ hoy, personas }: { hoy: ClaveFecha; personas: string[] }) {
  const [abierto, setAbierto] = useState(false);
  const [persona, setPersona] = useState("");
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(hoy);
  const [nota, setNota] = useState("");

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    prestamos.guardar({
      id: nuevoId(),
      persona: persona.trim(),
      valor: leerPesos(valor),
      fecha,
      nota: nota.trim(),
      abonos: [],
    });
    setPersona("");
    setValor("");
    setNota("");
    setAbierto(false);
  }

  if (!abierto) {
    return (
      <button className="boton-principal w-full" onClick={() => setAbierto(true)}>
        + Anotar préstamo
      </button>
    );
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-2">
      <input
        className="campo"
        placeholder="¿A quién le prestaste?"
        list="personas"
        value={persona}
        onChange={(e) => setPersona(e.target.value)}
        autoFocus
        required
      />
      <datalist id="personas">
        {personas.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <div className="grid grid-cols-2 gap-2">
        <input
          className="campo"
          placeholder="$ Valor"
          inputMode="numeric"
          value={valor}
          onChange={(e) => setValor(escribirPesos(e.target.value))}
          required
        />
        <input className="campo" type="date" value={fecha} onChange={(e) => setFecha(e.target.value || hoy)} />
      </div>
      <input
        className="campo"
        placeholder="Nota (opcional, ej. para la gasolina)"
        value={nota}
        onChange={(e) => setNota(e.target.value)}
      />
      <div className="flex gap-2">
        <button type="button" className="boton-suave" onClick={() => setAbierto(false)}>
          Cerrar
        </button>
        <button className="boton-principal flex-1" disabled={!leerPesos(valor)}>
          Guardar préstamo
        </button>
      </div>
    </form>
  );
}
