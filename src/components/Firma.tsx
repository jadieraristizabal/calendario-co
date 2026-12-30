"use client";

import { Eraser, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Firma } from "@/lib/finanzas";

function ahoraTexto() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Ventana para firmar con el dedo. La firma queda con nombre, fecha y hora. */
export function PanelFirma(props: {
  nombreInicial: string;
  resumen: React.ReactNode; // lo que se está firmando (recibí $X por los meses...)
  onFirmar: (f: Firma) => void;
  onCancelar: () => void;
}) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const dibujando = useRef(false);
  const [hayTrazo, setHayTrazo] = useState(false);
  const [nombre, setNombre] = useState(props.nombreInicial);

  // Ajusta el lienzo a su tamaño real en pantalla (nítido en el iPhone)
  useEffect(() => {
    const c = lienzo.current!;
    const dpr = window.devicePixelRatio || 1;
    c.width = c.clientWidth * dpr;
    c.height = c.clientHeight * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";
  }, []);

  function punto(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  }

  function empezar(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dibujando.current = true;
    const ctx = e.currentTarget.getContext("2d")!;
    const [x, y] = punto(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1); // un toque también deja un punto
    ctx.stroke();
  }

  function mover(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dibujando.current) return;
    const ctx = e.currentTarget.getContext("2d")!;
    const eventos = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const r = e.currentTarget.getBoundingClientRect();
    for (const ev of eventos) ctx.lineTo(ev.clientX - r.left, ev.clientY - r.top);
    ctx.stroke();
    if (!hayTrazo) setHayTrazo(true);
  }

  function terminar() {
    dibujando.current = false;
  }

  function limpiar() {
    const c = lienzo.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setHayTrazo(false);
  }

  function firmar() {
    const c = lienzo.current!;
    // Se guarda a tamaño normal (sin la densidad de pantalla) para que ocupe poco
    const copia = document.createElement("canvas");
    copia.width = c.clientWidth;
    copia.height = c.clientHeight;
    copia.getContext("2d")!.drawImage(c, 0, 0, copia.width, copia.height);
    props.onFirmar({ imagen: copia.toDataURL("image/png"), nombre: nombre.trim(), fechaHora: ahoraTexto() });
  }

  // Se dibuja directo en <body> para que ningún recuadro recortado la tape
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="tarjeta w-full max-w-md space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <span className="h-5 w-[3px] rounded-full bg-neon" />
          <h2 className="titulo flex-1 text-3xl">Firma</h2>
          <button type="button" className="boton-icono" onClick={props.onCancelar} aria-label="Cancelar">
            <X size={20} />
          </button>
        </div>

        <div className="corte bg-white/5 p-3 text-sm leading-relaxed [--c:10px]">{props.resumen}</div>

        <input
          className="campo"
          placeholder="Nombre de quien firma"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <div className="relative">
          <canvas
            ref={lienzo}
            className="corte block h-48 w-full touch-none border border-dashed border-neon/60 bg-black/50 [--c:12px]"
            onPointerDown={empezar}
            onPointerMove={mover}
            onPointerUp={terminar}
            onPointerCancel={terminar}
          />
          {!hayTrazo && (
            <p className="pointer-events-none absolute inset-0 grid place-items-center font-titulo text-lg text-slate-500 uppercase">
              Firme aquí con el dedo
            </p>
          )}
          <span className="pointer-events-none absolute right-6 bottom-8 left-6 border-b border-white/20" />
        </div>

        <p className="text-xs text-slate-400">
          Al firmar, este aporte queda guardado y ya no se podrá borrar ni cambiar.
        </p>

        <div className="flex gap-2">
          <button type="button" className="boton-suave flex items-center gap-1" onClick={limpiar} disabled={!hayTrazo}>
            <Eraser size={16} /> Repetir
          </button>
          <button type="button" className="boton-principal flex-1" onClick={firmar} disabled={!hayTrazo || !nombre.trim()}>
            Firmar y guardar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Firma ampliada para revisarla. */
export function VerFirma({ firma, detalle, onCerrar }: { firma: Firma; detalle: React.ReactNode; onCerrar: () => void }) {
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onCerrar}
    >
      <div className="tarjeta w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center">
          <h2 className="titulo text-2xl">Aporte firmado</h2>
          <button type="button" className="boton-icono ml-auto" onClick={onCerrar} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>
        <div className="text-sm leading-relaxed">{detalle}</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagen guardada en el dispositivo */}
        <img src={firma.imagen} alt={`Firma de ${firma.nombre}`} className="corte w-full bg-black/50 [--c:12px]" />
        <p className="font-titulo font-semibold text-neon uppercase">
          ✓ Firmado por {firma.nombre} · {firma.fechaHora.replace(" ", " a las ")}
        </p>
      </div>
    </div>,
    document.body,
  );
}
