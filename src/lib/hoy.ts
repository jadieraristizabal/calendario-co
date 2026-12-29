"use client";

import { useSyncExternalStore } from "react";
import { aClave } from "./fechas";

const nada = () => () => {};

/** Fecha de hoy ("AAAA-MM-DD"); null mientras la página se dibuja en el servidor. */
export function useHoy() {
  return useSyncExternalStore(nada, () => aClave(new Date()), () => null);
}
