"use client";

// Estado de la sesión en la nube. Firebase se carga aparte (solo en el navegador), desde ./nube.
import { useSyncExternalStore } from "react";

export type Sesion = { listo: boolean; correo: string | null };
let estado: Sesion = { listo: false, correo: null };
const oyentes = new Set<() => void>();

export function cambiarSesion(nueva: Sesion) {
  estado = nueva;
  oyentes.forEach((cb) => cb());
}

export function useSesion() {
  return useSyncExternalStore(
    (cb) => {
      oyentes.add(cb);
      return () => oyentes.delete(cb);
    },
    () => estado,
    () => estado,
  );
}

/** Carga Firebase solo cuando hace falta (no existe en el servidor). */
export const nube = () => import("./nube");
