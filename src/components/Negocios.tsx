"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { aClave, deClave, diasEntre, fechaLarga, sumarDias, type ClaveFecha } from "@/lib/fechas";
import {
  escribirPesos,
  leerPesos,
  negocios,
  pesos,
  resumenNegocio,
  type Movimiento,
  type Negocio,
} from "@/lib/finanzas";
import { Vacio } from "./Seccion";

export function Negocios({ hoy }: { hoy: ClaveFecha }) {
  const lista = negocios.useLista();
  const [creando, setCreando] = useState(false);
  const totalAportado = lista.reduce((t, n) => t + resumenNegocio(n).aportado, 0);

  return (
    <>
      <div className="tarjeta">
        <p className="font-titulo font-semibold tracking-wide text-slate-300 uppercase">Has aportado</p>
        <p className="titulo mt-1 text-5xl leading-none text-neon">{pesos(totalAportado)}</p>
        <p className="mt-2 text-sm text-slate-400">
          Plata que das a tus negocios. No es préstamo: no cuenta como deuda.
        </p>
      </div>

      {lista.length === 0 && !creando && <Vacio>Aún no tienes negocios anotados.</Vacio>}

      <ul className="space-y-4">
        {lista.map((n) => (
          <TarjetaNegocio key={n.id} n={n} hoy={hoy} />
        ))}
      </ul>

      {creando ? (
        <NuevoNegocio onCerrar={() => setCreando(false)} />
      ) : (
        <button className="boton-principal w-full" onClick={() => setCreando(true)}>
          + Nuevo negocio
        </button>
      )}
    </>
  );
}

function TarjetaNegocio({ n, hoy }: { n: Negocio; hoy: ClaveFecha }) {
  const [anotando, setAnotando] = useState<Movimiento["tipo"] | null>(null);
  const [verHistorial, setVerHistorial] = useState(false);
  const r = resumenNegocio(n);
  const proximo = r.ultimo && r.cadaDias ? aClave(sumarDias(deClave(r.ultimo.fecha), r.cadaDias)) : null;
  const historial = [...n.movimientos].sort((a, b) => b.fecha.localeCompare(a.fecha));

  function borrarMovimiento(m: Movimiento) {
    if (confirm(`¿Borrar el movimiento de ${pesos(m.valor)}?`))
      negocios.guardar({ ...n, movimientos: n.movimientos.filter((x) => x.id !== m.id) });
  }

  return (
    <li className="tarjeta space-y-3">
      <div className="flex items-start gap-3">
        <span className="text-3xl">💼</span>
        <div className="min-w-0 flex-1">
          <p className="titulo text-2xl leading-7">{n.nombre}</p>
          {n.socio && <p className="text-sm text-slate-400">Con {n.socio}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="corte bg-white/5 p-3 [--c:10px]">
          <p className="font-titulo text-sm font-semibold text-slate-400 uppercase">Le has dado</p>
          <p className="titulo text-2xl text-neon">{pesos(r.aportado)}</p>
          <p className="text-xs text-slate-400">
            {r.cantidad} {r.cantidad === 1 ? "aporte" : "aportes"}
          </p>
        </div>
        <div className="corte bg-white/5 p-3 [--c:10px]">
          <p className="font-titulo text-sm font-semibold text-slate-400 uppercase">Te ha dado</p>
          <p className="titulo text-2xl">{pesos(r.recibido)}</p>
          <p className="text-xs text-slate-400">Ganancias</p>
        </div>
      </div>

      {r.ultimo && (
        <div className="space-y-0.5 text-sm">
          <p>
            <span className="text-slate-400">Último aporte: </span>
            {pesos(r.ultimo.valor)} · {fechaLarga(r.ultimo.fecha, true)}
            {diasEntre(r.ultimo.fecha, hoy) > 0 && (
              <span className="text-slate-400"> (hace {diasEntre(r.ultimo.fecha, hoy)} días)</span>
            )}
          </p>
          {proximo && (
            <p>
              <span className="text-slate-400">Sueles aportar cada {r.cadaDias} días → próximo aprox: </span>
              <span className={proximo <= hoy ? "font-semibold text-neon" : ""}>
                {proximo <= hoy ? "¡ya toca!" : fechaLarga(proximo)}
              </span>
            </p>
          )}
        </div>
      )}

      {anotando ? (
        <NuevoMovimiento
          tipo={anotando}
          hoy={hoy}
          onGuardar={(m) => {
            negocios.guardar({ ...n, movimientos: [...n.movimientos, m] });
            setAnotando(null);
          }}
          onCerrar={() => setAnotando(null)}
        />
      ) : (
        <div className="flex gap-2">
          <button className="boton-principal flex-1 text-base" onClick={() => setAnotando("aporte")}>
            + Le di plata
          </button>
          <button className="boton-suave flex-1" onClick={() => setAnotando("recibido")}>
            + Recibí
          </button>
        </div>
      )}

      {historial.length > 0 && (
        <div>
          <button
            className="font-titulo text-sm font-semibold tracking-wide text-slate-400 uppercase"
            onClick={() => setVerHistorial(!verHistorial)}
          >
            {verHistorial ? "▾" : "▸"} Historial ({historial.length})
          </button>
          {verHistorial && (
            <ul className="mt-2 divide-y divide-white/10">
              {historial.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <span className={`font-titulo text-lg font-bold ${m.tipo === "aporte" ? "text-neon" : "text-emerald-400"}`}>
                    {m.tipo === "aporte" ? "−" : "+"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block first-letter:uppercase">
                      {m.tipo === "aporte" ? "Le di" : "Recibí"} · {fechaLarga(m.fecha, true)}
                    </span>
                    {m.nota && <span className="block truncate text-xs text-slate-400">{m.nota}</span>}
                  </span>
                  <span className="font-titulo text-lg font-bold">{pesos(m.valor)}</span>
                  <button
                    className="text-slate-500 hover:text-red-400"
                    onClick={() => borrarMovimiento(m)}
                    aria-label="Borrar"
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <button
        className="font-titulo text-sm font-semibold text-red-400/70 uppercase hover:text-red-400"
        onClick={() =>
          confirm(`¿Borrar "${n.nombre}" con todo su historial?`) && negocios.borrar(n.id)
        }
      >
        Borrar negocio
      </button>
    </li>
  );
}

function NuevoMovimiento(props: {
  tipo: Movimiento["tipo"];
  hoy: ClaveFecha;
  onGuardar: (m: Movimiento) => void;
  onCerrar: () => void;
}) {
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(props.hoy);
  const [nota, setNota] = useState("");

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    props.onGuardar({ id: nuevoId(), tipo: props.tipo, valor: leerPesos(valor), fecha, nota: nota.trim() });
  }

  return (
    <form onSubmit={guardar} className="space-y-2">
      <p className="font-titulo text-lg font-bold uppercase">
        {props.tipo === "aporte" ? "¿Cuánto le diste?" : "¿Cuánto recibiste?"}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <input
          className="campo"
          placeholder="$ Valor"
          inputMode="numeric"
          value={valor}
          onChange={(e) => setValor(escribirPesos(e.target.value))}
          autoFocus
          required
        />
        <input className="campo" type="date" value={fecha} onChange={(e) => setFecha(e.target.value || props.hoy)} />
      </div>
      <input
        className="campo"
        placeholder="Nota (opcional, ej. para mercancía)"
        value={nota}
        onChange={(e) => setNota(e.target.value)}
      />
      <div className="flex gap-2">
        <button type="button" className="boton-suave" onClick={props.onCerrar}>
          Cancelar
        </button>
        <button className="boton-principal flex-1" disabled={!leerPesos(valor)}>
          Guardar
        </button>
      </div>
    </form>
  );
}

function NuevoNegocio({ onCerrar }: { onCerrar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [socio, setSocio] = useState("");

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    negocios.guardar({ id: nuevoId(), nombre: nombre.trim(), socio: socio.trim(), movimientos: [] });
    onCerrar();
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-3">
      <div className="flex items-center">
        <h2 className="titulo text-2xl">Nuevo negocio</h2>
        <button type="button" className="boton-icono ml-auto" onClick={onCerrar} aria-label="Cerrar">
          <X size={20} />
        </button>
      </div>
      <input
        className="campo"
        placeholder="Nombre (ej. Negocio con mi hermana)"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        autoFocus
        required
      />
      <input
        className="campo"
        placeholder="¿Con quién? (opcional, ej. mi hermana)"
        value={socio}
        onChange={(e) => setSocio(e.target.value)}
      />
      <button className="boton-principal w-full" disabled={!nombre.trim()}>
        <Plus size={18} className="mr-1 inline" /> Crear negocio
      </button>
    </form>
  );
}
