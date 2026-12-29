"use client";

// Eventos del calendario (partidos, viajes, carreras...).
import { crearAlmacen } from "./almacen";
import type { ClaveFecha } from "./fechas";

export type Categoria = "futbol" | "carros" | "viaje" | "bici" | "cumple" | "otro";

export const CATEGORIAS: Record<Categoria, { nombre: string; icono: string; color: string }> = {
  futbol: { nombre: "Fútbol", icono: "⚽", color: "bg-emerald-500" },
  carros: { nombre: "Carros", icono: "🏎️", color: "bg-red-500" },
  viaje: { nombre: "Viaje", icono: "✈️", color: "bg-sky-500" },
  bici: { nombre: "Bici", icono: "🚴", color: "bg-orange-500" },
  cumple: { nombre: "Cumpleaños", icono: "🎂", color: "bg-pink-500" },
  otro: { nombre: "Otro", icono: "📌", color: "bg-violet-500" },
};

export type Evento = {
  id: string;
  titulo: string;
  categoria: Categoria;
  inicio: ClaveFecha;
  fin: ClaveFecha; // igual a inicio si es de un solo día
  hora: string; // "HH:MM" o "" si es todo el día
  notas: string;
};

export const eventos = crearAlmacen<Evento>("calendario-co:eventos");

/** Eventos que ocurren en una fecha (incluye los de varios días, como un viaje). */
export function eventosDelDia(lista: Evento[], fecha: ClaveFecha) {
  return lista
    .filter((e) => e.inicio <= fecha && fecha <= e.fin)
    .sort((a, b) => (a.hora || "99").localeCompare(b.hora || "99"));
}
