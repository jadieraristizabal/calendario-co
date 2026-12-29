"use client";

// Pendientes, gastos por actividad y préstamos.
import { crearAlmacen } from "./almacen";
import type { ClaveFecha } from "./fechas";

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
