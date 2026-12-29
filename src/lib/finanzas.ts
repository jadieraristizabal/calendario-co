"use client";

// Pendientes, gastos por actividad y préstamos.
import { crearAlmacen } from "./almacen";
import { diasEntre, type ClaveFecha } from "./fechas";

// ---------- Pendientes ----------

export type Pendiente = {
  id: string;
  texto: string;
  tipo: "hacer" | "comprar";
  fecha: ClaveFecha;
  hecho: boolean;
};

export const pendientes = crearAlmacen<Pendiente>("calendario-co:pendientes");

// ---------- Gastos ----------

export type Gasto = {
  id: string;
  actividad: string; // ej. "Carro de carreras"
  concepto: string; // ej. "Llantas"
  valor: number;
  fecha: ClaveFecha;
};

export const gastos = crearAlmacen<Gasto>("calendario-co:gastos");

// ---------- Préstamos ----------

export type Abono = { fecha: ClaveFecha; valor: number };

export type Prestamo = {
  id: string;
  persona: string;
  valor: number;
  fecha: ClaveFecha;
  nota: string;
  abonos: Abono[];
};

export const prestamos = crearAlmacen<Prestamo>("calendario-co:prestamos");

export function saldo(p: Prestamo) {
  return Math.max(0, p.valor - p.abonos.reduce((t, a) => t + a.valor, 0));
}

// ---------- Negocios (aportes que no se devuelven) ----------

export type Movimiento = {
  id: string;
  fecha: ClaveFecha;
  valor: number;
  tipo: "aporte" | "recibido"; // aporte = le di plata; recibido = me dio ganancia
  nota: string;
};

export type Negocio = {
  id: string;
  nombre: string; // ej. "Negocio con mi hermana"
  socio: string; // con quién
  movimientos: Movimiento[];
};

export const negocios = crearAlmacen<Negocio>("calendario-co:negocios");

export function resumenNegocio(n: Negocio) {
  const aportes = n.movimientos.filter((m) => m.tipo === "aporte").sort((a, b) => a.fecha.localeCompare(b.fecha));
  const aportado = aportes.reduce((t, m) => t + m.valor, 0);
  const recibido = n.movimientos.filter((m) => m.tipo === "recibido").reduce((t, m) => t + m.valor, 0);
  const ultimo = aportes.at(-1) ?? null;
  // Cada cuántos días se aporta, en promedio (con al menos 2 aportes)
  let cadaDias: number | null = null;
  if (aportes.length >= 2) {
    cadaDias = Math.round(diasEntre(aportes[0].fecha, aportes.at(-1)!.fecha) / (aportes.length - 1));
  }
  return { aportado, recibido, ultimo, cadaDias, cantidad: aportes.length };
}

// ---------- Formato ----------

export function pesos(valor: number) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(
    valor,
  );
}

/** Convierte lo que escribe el usuario ("1.500.000", "1500000", "$ 20.000") en número. */
export function leerPesos(texto: string) {
  return Number(texto.replace(/[^\d]/g, "")) || 0;
}

/** "1500000" → "1.500.000" mientras se escribe. */
export function escribirPesos(texto: string) {
  const n = leerPesos(texto);
  return n ? n.toLocaleString("es-CO") : "";
}
