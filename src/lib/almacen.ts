"use client";

// Listas guardadas en este dispositivo (localStorage) que se actualizan en vivo en toda la app.
import { useSyncExternalStore } from "react";

export type ConId = { id: string };

const almacenes = new Map<string, Almacen<ConId>>();

/** Cuando hay sesión en la nube, cada cambio local también se envía allá. */
type Remoto = { guardar(clave: string, item: ConId): void; borrar(clave: string, id: string): void };
let remoto: Remoto | null = null;
export function conectarRemoto(r: Remoto | null) {
  remoto = r;
}
export const todosLosAlmacenes = () => [...almacenes.values()];

export type Almacen<T extends ConId> = ReturnType<typeof crearAlmacen<T>>;

export function crearAlmacen<T extends ConId>(clave: string) {
  const VACIO: T[] = [];
  const oyentes = new Set<() => void>();
  let textoLeido: string | null = null;
  let datos: T[] = VACIO;

  function leer(): T[] {
    const texto = localStorage.getItem(clave);
    if (texto !== textoLeido) {
      textoLeido = texto;
      try {
        const v = texto ? JSON.parse(texto) : VACIO;
        datos = Array.isArray(v) ? v : VACIO;
      } catch {
        datos = VACIO;
      }
    }
    return datos;
  }

  function suscribir(cb: () => void) {
    oyentes.add(cb);
    // Si se cambia en otra pestaña, también se actualiza esta
    const alCambiar = (e: StorageEvent) => e.key === clave && cb();
    window.addEventListener("storage", alCambiar);
    return () => {
      oyentes.delete(cb);
      window.removeEventListener("storage", alCambiar);
    };
  }

  /** Escribe la lista en este dispositivo (sin enviarla a la nube). */
  function guardarTodo(lista: T[]) {
    localStorage.setItem(clave, JSON.stringify(lista));
    oyentes.forEach((cb) => cb());
  }

  const almacen = {
    clave,
    leer,
    guardarTodo,
    useLista: () => useSyncExternalStore(suscribir, leer, () => VACIO),
    /** Crea o reemplaza (según el id). */
    guardar(item: T) {
      const lista = leer();
      const existe = lista.some((x) => x.id === item.id);
      guardarTodo(existe ? lista.map((x) => (x.id === item.id ? item : x)) : [...lista, item]);
      remoto?.guardar(clave, item);
    },
    borrar(id: string) {
      guardarTodo(leer().filter((x) => x.id !== id));
      remoto?.borrar(clave, id);
    },
  };
  almacenes.set(clave, almacen as unknown as Almacen<ConId>);
  return almacen;
}

export function nuevoId() {
  // crypto.randomUUID solo existe en HTTPS; en la red local (http) se usa la alternativa
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// ---------- Copia de seguridad (todas las secciones) ----------

export function exportarTodo() {
  const datos: Record<string, unknown> = { version: 1 };
  for (const [clave, a] of almacenes) datos[clave] = a.leer();
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "calendario-co-copia.json";
  enlace.click();
  URL.revokeObjectURL(url);
}

/** Agrega lo que haya en la copia sin duplicar lo que ya existe. Devuelve cuántos elementos agregó. */
export async function importarTodo(archivo: File) {
  const datos = JSON.parse(await archivo.text());
  if (typeof datos !== "object" || datos === null || Array.isArray(datos)) throw new Error("Archivo no válido");
  let agregados = 0;
  for (const [clave, a] of almacenes) {
    const entrantes = datos[clave];
    if (!Array.isArray(entrantes)) continue;
    const actuales = a.leer();
    const ids = new Set(actuales.map((x) => x.id));
    const nuevos = entrantes.filter((x) => typeof x?.id === "string" && !ids.has(x.id));
    agregados += nuevos.length;
    a.guardarTodo([...actuales, ...nuevos]);
    for (const n of nuevos) remoto?.guardar(clave, n);
  }
  return agregados;
}
