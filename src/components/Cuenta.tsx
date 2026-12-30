"use client";

import { Cloud, CloudOff } from "lucide-react";
import { useState } from "react";
import { nube, useSesion } from "@/lib/sesion";

/** Tarjeta para entrar a la nube; si ya hay sesión muestra el correo y "Salir". */
export function Cuenta({ soloSiFalta }: { soloSiFalta?: boolean }) {
  const sesion = useSesion();
  const [crear, setCrear] = useState(true);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (!sesion.listo) return null;

  if (sesion.correo) {
    if (soloSiFalta) return null;
    return (
      <div className="flex items-center gap-3">
        <Cloud size={20} className="shrink-0 text-neon" />
        <p className="min-w-0 flex-1 text-slate-300">
          Guardado en la nube
          <span className="block truncate text-xs text-slate-400">{sesion.correo}</span>
        </p>
        <button
          className="boton-suave"
          onClick={async () => confirm("¿Salir de la cuenta en este celular?") && (await nube()).salir()}
        >
          Salir
        </button>
      </div>
    );
  }

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    setEnviando(true);
    setMensaje("");
    try {
      const n = await nube();
      await n.entrar(correo, clave, crear);
    } catch (e) {
      setMensaje((await nube()).mensajeError(e));
    } finally {
      setEnviando(false);
    }
  }

  async function recuperar() {
    const n = await nube();
    try {
      await n.recuperarClave(correo);
      setMensaje("Te enviamos un correo para cambiar la clave.");
    } catch (e) {
      setMensaje(n.mensajeError(e));
    }
  }

  return (
    <form onSubmit={enviar} className={`space-y-3 ${soloSiFalta ? "tarjeta border-neon/40" : ""}`}>
      <div className="flex items-start gap-3">
        <CloudOff size={22} className="mt-0.5 shrink-0 text-neon" />
        <div>
          <p className="font-titulo text-lg font-bold uppercase">Guarda todo en la nube</p>
          <p className="text-sm text-slate-400">
            Así no se pierde nada y lo ves igual en Safari, en el ícono o en otro celular.
          </p>
        </div>
      </div>
      <input
        className="campo"
        type="email"
        autoComplete="email"
        placeholder="Tu correo"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        required
      />
      <input
        className="campo"
        type="password"
        autoComplete={crear ? "new-password" : "current-password"}
        placeholder={crear ? "Inventa una clave (mínimo 6)" : "Tu clave"}
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        minLength={6}
        required
      />
      {mensaje && <p className="text-sm text-neon">{mensaje}</p>}
      <button className="boton-principal w-full" disabled={enviando}>
        {enviando ? "Un momento..." : crear ? "Crear cuenta" : "Entrar"}
      </button>
      <div className="flex justify-between text-sm">
        <button type="button" className="text-slate-300 underline" onClick={() => setCrear(!crear)}>
          {crear ? "Ya tengo cuenta" : "Crear una cuenta nueva"}
        </button>
        {!crear && (
          <button type="button" className="text-slate-400 underline" onClick={recuperar}>
            Olvidé la clave
          </button>
        )}
      </div>
    </form>
  );
}
