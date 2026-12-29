"use client";

import { useRef, useState } from "react";
import { exportarTodo, importarTodo } from "@/lib/almacen";
// Se importan para que sus datos entren en la copia de seguridad
import "@/lib/eventos";
import "@/lib/finanzas";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const enlaceFestivos = () => `webcal://${window.location.host}${base}/festivos.ics`;

export function Opciones() {
  const archivo = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState("");
  const [copiado, setCopiado] = useState(false);

  async function importar(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0];
    ev.target.value = "";
    if (!f) return;
    try {
      const n = await importarTodo(f);
      setMensaje(`Se recuperaron ${n} registros.`);
    } catch {
      setMensaje("Ese archivo no es una copia de seguridad válida.");
    }
  }

  function copiarEnlace() {
    const url = enlaceFestivos();
    navigator.clipboard?.writeText(url).then(() => {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    });
  }

  return (
    <details className="tarjeta text-sm">
      <summary className="cursor-pointer font-medium text-slate-300">Más opciones</summary>
      <div className="mt-4 space-y-4">
        <div className="space-y-2">
          <p className="font-medium">Festivos en el Calendario de Apple</p>
          <p className="text-slate-400">
            Suscríbete y los festivos de Colombia aparecerán también en el calendario del iPhone.
          </p>
          <div className="flex gap-2">
            <a href={`${base}/festivos.ics`} className="boton-suave flex-1 text-center" onClick={abrirWebcal}>
              Suscribirme
            </a>
            <button className="boton-suave flex-1" onClick={copiarEnlace}>
              {copiado ? "¡Copiado!" : "Copiar enlace"}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-medium">Copia de seguridad</p>
          <p className="text-slate-400">
            Todo (eventos, pendientes, gastos, préstamos y negocios) se guarda en este dispositivo. Descarga una copia para no
            perderlo o para pasarlo a otro celular.
          </p>
          <div className="flex gap-2">
            <button className="boton-suave flex-1" onClick={exportarTodo}>
              Descargar
            </button>
            <button className="boton-suave flex-1" onClick={() => archivo.current?.click()}>
              Restaurar
            </button>
          </div>
          <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={importar} />
          {mensaje && <p className="text-neon">{mensaje}</p>}
        </div>
      </div>
    </details>
  );
}

/** En iPhone/Mac, webcal:// abre directamente la suscripción en Calendario. */
function abrirWebcal(ev: React.MouseEvent<HTMLAnchorElement>) {
  ev.preventDefault();
  window.location.href = enlaceFestivos();
}
