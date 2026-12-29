"use client";

import { ChevronLeft, ChevronRight, Lock, PenLine, Plus, X } from "lucide-react";
import { useState } from "react";
import { nuevoId } from "@/lib/almacen";
import { aClave, deClave, diasEntre, fechaLarga, MESES, sumarDias, type ClaveFecha } from "@/lib/fechas";
import {
  borrarNegocio,
  escribirPesos,
  guardarNegocio,
  leerPesos,
  mesSiguiente,
  negocios,
  pesos,
  resumenNegocio,
  textoMeses,
  type Firma,
  type Movimiento,
  type Negocio,
} from "@/lib/finanzas";
import { PanelFirma, VerFirma } from "./Firma";
import { Vacio } from "./Seccion";

const MES_CORTO = (i: number) => MESES[i].slice(0, 3);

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

/** "le di $1.500.000 el jueves 15 de octubre de 2026 por los meses Sep–Oct 2026" */
function Resumen({ m, socio }: { m: Pick<Movimiento, "valor" | "fecha" | "meses" | "nota">; socio: string }) {
  return (
    <>
      {socio ? socio.charAt(0).toUpperCase() + socio.slice(1) : "El socio"} recibe <b className="text-neon">{pesos(m.valor)}</b> el {fechaLarga(m.fecha, true)}
      {m.meses?.length ? (
        <>
          {" "}
          por {m.meses.length === 1 ? "el mes" : "los meses"} <b>{textoMeses(m.meses)}</b>
        </>
      ) : null}
      .{m.nota && <span className="block text-slate-400">Nota: {m.nota}</span>}
    </>
  );
}

function TarjetaNegocio({ n, hoy }: { n: Negocio; hoy: ClaveFecha }) {
  const [anotando, setAnotando] = useState<Movimiento["tipo"] | null>(null);
  const [verHistorial, setVerHistorial] = useState(false);
  const [firmando, setFirmando] = useState<Movimiento | null>(null);
  const [viendo, setViendo] = useState<Movimiento | null>(null);
  const r = resumenNegocio(n);
  const proximo = r.ultimo && r.cadaDias ? aClave(sumarDias(deClave(r.ultimo.fecha), r.cadaDias)) : null;
  const historial = [...n.movimientos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const conFirmas = n.movimientos.some((m) => m.firma);
  const anioTira = Number((r.pagadoHasta ?? hoy).slice(0, 4));

  function guardarMovimiento(m: Movimiento) {
    guardarNegocio({ ...n, movimientos: [...n.movimientos.filter((x) => x.id !== m.id), m] });
  }

  function borrarMovimiento(m: Movimiento) {
    if (m.firma) return; // los firmados no se borran
    if (confirm(`¿Borrar el movimiento de ${pesos(m.valor)}?`))
      guardarNegocio({ ...n, movimientos: n.movimientos.filter((x) => x.id !== m.id) });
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

      {/* Meses pagados del año */}
      {r.mesesPagados.length > 0 && (
        <div>
          <p className="mb-1.5 font-titulo font-semibold uppercase">
            <span className="text-slate-400">Pagado hasta: </span>
            <span className="text-neon">
              {MESES[Number(r.pagadoHasta!.slice(5)) - 1]} {r.pagadoHasta!.slice(0, 4)}
            </span>
          </p>
          <div className="grid grid-cols-6 gap-1">
            {MESES.map((_, i) => {
              const clave = `${anioTira}-${String(i + 1).padStart(2, "0")}`;
              const pagado = r.mesesPagados.includes(clave);
              return (
                <span
                  key={clave}
                  className={`inclinado py-1 text-center font-titulo text-sm font-bold uppercase [--i:6px] ${
                    pagado ? "bg-neon text-black" : "bg-white/5 text-slate-500"
                  }`}
                >
                  {MES_CORTO(i)}
                </span>
              );
            })}
          </div>
          <p className="mt-1 text-right font-titulo text-xs text-slate-500">{anioTira}</p>
        </div>
      )}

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
          socio={n.socio}
          mesesSugeridos={
            r.pagadoHasta ? [mesSiguiente(r.pagadoHasta), mesSiguiente(r.pagadoHasta, 2)] : [hoy.slice(0, 7)]
          }
          mesesPagados={r.mesesPagados}
          onGuardar={(m) => {
            guardarMovimiento(m);
            setAnotando(null);
            setVerHistorial(true);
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
                <li key={m.id} className="space-y-1.5 py-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-titulo text-lg font-bold ${m.tipo === "aporte" ? "text-neon" : "text-emerald-400"}`}
                    >
                      {m.tipo === "aporte" ? "−" : "+"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block first-letter:uppercase">
                        {m.tipo === "aporte" ? "Le di" : "Recibí"} · {fechaLarga(m.fecha, true)}
                      </span>
                      {m.meses?.length ? (
                        <span className="block font-titulo font-semibold text-neon uppercase">
                          {textoMeses(m.meses)}
                        </span>
                      ) : null}
                      {m.nota && <span className="block truncate text-xs text-slate-400">{m.nota}</span>}
                    </span>
                    <span className="font-titulo text-lg font-bold">{pesos(m.valor)}</span>
                    {m.firma ? (
                      <Lock size={16} className="text-neon" aria-label="Firmado, no se puede borrar" />
                    ) : (
                      <button
                        className="text-slate-500 hover:text-red-400"
                        onClick={() => borrarMovimiento(m)}
                        aria-label="Borrar"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  {m.tipo === "aporte" &&
                    (m.firma ? (
                      <button
                        onClick={() => setViendo(m)}
                        className="corte flex w-full items-center gap-3 bg-white/5 p-2 text-left [--c:8px]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- imagen guardada en el dispositivo */}
                        <img src={m.firma.imagen} alt="" className="h-10 w-24 object-contain" />
                        <span className="text-xs text-slate-300">
                          ✓ Firmado por <b>{m.firma.nombre}</b>
                          <span className="block text-slate-500">{m.firma.fechaHora.replace(" ", " · ")}</span>
                        </span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setFirmando(m)}
                        className="corte flex w-full items-center justify-center gap-2 border border-dashed border-neon/60 py-2 font-titulo font-semibold text-neon uppercase [--c:8px]"
                      >
                        <PenLine size={16} /> Falta firma · Firmar ahora
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {conFirmas ? (
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <Lock size={12} /> Tiene aportes firmados: no se puede borrar.
        </p>
      ) : (
        <button
          className="font-titulo text-sm font-semibold text-red-400/70 uppercase hover:text-red-400"
          onClick={() => confirm(`¿Borrar "${n.nombre}" con todo su historial?`) && borrarNegocio(n.id)}
        >
          Borrar negocio
        </button>
      )}

      {firmando && (
        <PanelFirma
          nombreInicial={n.socio}
          resumen={<Resumen m={firmando} socio={n.socio} />}
          onFirmar={(firma) => {
            guardarMovimiento({ ...firmando, firma });
            setFirmando(null);
          }}
          onCancelar={() => setFirmando(null)}
        />
      )}
      {viendo?.firma && (
        <VerFirma firma={viendo.firma} detalle={<Resumen m={viendo} socio={n.socio} />} onCerrar={() => setViendo(null)} />
      )}
    </li>
  );
}

function SelectorMeses(props: { elegidos: string[]; pagados: string[]; onCambiar: (m: string[]) => void }) {
  const [anio, setAnio] = useState(() => Number((props.elegidos[0] ?? aClave(new Date())).slice(0, 4)));
  function alternar(m: string) {
    props.onCambiar(props.elegidos.includes(m) ? props.elegidos.filter((x) => x !== m) : [...props.elegidos, m].sort());
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center">
        <p className="flex-1 font-titulo text-sm font-semibold tracking-wider text-slate-400 uppercase">
          ¿Qué meses le pagas?
        </p>
        <button type="button" className="p-1 hover:text-neon" onClick={() => setAnio(anio - 1)} aria-label="Año anterior">
          <ChevronLeft size={18} />
        </button>
        <span className="titulo w-12 text-center text-lg">{anio}</span>
        <button type="button" className="p-1 hover:text-neon" onClick={() => setAnio(anio + 1)} aria-label="Año siguiente">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {MESES.map((_, i) => {
          const m = `${anio}-${String(i + 1).padStart(2, "0")}`;
          const elegido = props.elegidos.includes(m);
          const yaPagado = props.pagados.includes(m);
          return (
            <button
              key={m}
              type="button"
              onClick={() => alternar(m)}
              className={`inclinado py-2 font-titulo font-bold uppercase transition [--i:8px] ${
                elegido ? "bg-neon text-black" : yaPagado ? "bg-white/5 text-slate-600 line-through" : "bg-white/10"
              }`}
            >
              {MES_CORTO(i)}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-xs text-slate-400">
        {props.elegidos.length ? `Elegidos: ${textoMeses(props.elegidos)}` : "Toca los meses que cubre este pago."}
        {props.pagados.length > 0 && " Los tachados ya están pagados."}
      </p>
    </div>
  );
}

function NuevoMovimiento(props: {
  tipo: Movimiento["tipo"];
  hoy: ClaveFecha;
  socio: string;
  mesesSugeridos: string[];
  mesesPagados: string[];
  onGuardar: (m: Movimiento) => void;
  onCerrar: () => void;
}) {
  const esAporte = props.tipo === "aporte";
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(props.hoy);
  const [nota, setNota] = useState("");
  const [meses, setMeses] = useState<string[]>(esAporte ? props.mesesSugeridos : []);
  const [firmando, setFirmando] = useState(false);

  const borrador = { valor: leerPesos(valor), fecha, nota: nota.trim(), meses: esAporte ? meses : undefined };

  function guardar(firma?: Firma) {
    props.onGuardar({ id: nuevoId(), tipo: props.tipo, ...borrador, ...(firma ? { firma } : {}) });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (esAporte) setFirmando(true);
        else guardar();
      }}
      className="space-y-3"
    >
      <p className="font-titulo text-lg font-bold uppercase">
        {esAporte ? "¿Cuánto le diste?" : "¿Cuánto recibiste?"}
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
      {esAporte && <SelectorMeses elegidos={meses} pagados={props.mesesPagados} onCambiar={setMeses} />}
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
        <button className="boton-principal flex flex-1 items-center justify-center gap-2" disabled={!borrador.valor}>
          {esAporte ? (
            <>
              <PenLine size={18} /> Firmar
            </>
          ) : (
            "Guardar"
          )}
        </button>
      </div>
      {esAporte && (
        <button
          type="button"
          className="w-full text-center text-xs text-slate-400 underline disabled:opacity-40"
          disabled={!borrador.valor}
          onClick={() => guardar()}
        >
          Guardar sin firma (firmar después)
        </button>
      )}

      {firmando && (
        <PanelFirma
          nombreInicial={props.socio}
          resumen={<Resumen m={borrador} socio={props.socio} />}
          onFirmar={(f) => guardar(f)}
          onCancelar={() => setFirmando(false)}
        />
      )}
    </form>
  );
}

function NuevoNegocio({ onCerrar }: { onCerrar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [socio, setSocio] = useState("");

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    guardarNegocio({ id: nuevoId(), nombre: nombre.trim(), socio: socio.trim(), movimientos: [] });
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
        placeholder="¿Con quién? (ej. mi hermana, o su nombre)"
        value={socio}
        onChange={(e) => setSocio(e.target.value)}
      />
      <button className="boton-principal w-full" disabled={!nombre.trim()}>
        <Plus size={18} className="mr-1 inline" /> Crear negocio
      </button>
    </form>
  );
}
