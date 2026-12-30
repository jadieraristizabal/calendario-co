"use client";

// Eventos del calendario (partidos, viajes, carreras...).
import { crearAlmacen } from "./almacen";
import type { ClaveFecha } from "./fechas";

export type Categoria = "futbol" | "carros" | "viaje" | "bici" | "cumple" | "pareja" | "otro";

export const CATEGORIAS: Record<Categoria, { nombre: string; icono: string; color: string }> = {
  futbol: { nombre: "Fútbol", icono: "⚽", color: "bg-emerald-500" },
  carros: { nombre: "Carros", icono: "🏎️", color: "bg-red-500" },
  viaje: { nombre: "Viaje", icono: "✈️", color: "bg-sky-500" },
  bici: { nombre: "Bici", icono: "🚴", color: "bg-orange-500" },
  cumple: { nombre: "Cumpleaños", icono: "🎂", color: "bg-pink-500" },
  pareja: { nombre: "Pareja", icono: "❤️", color: "bg-rose-500" },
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
  repetir?: "mes" | "anio"; // se repite cada mes o cada año (desde la fecha de inicio)
};

export const eventos = crearAlmacen<Evento>("calendario-co:eventos");

/** ¿El evento ocurre en esa fecha? (incluye los de varios días y los que se repiten) */
export function ocurreEl(e: Evento, fecha: ClaveFecha) {
  if (fecha < e.inicio) return false;
  if (e.repetir === "mes") return fecha.slice(8) === e.inicio.slice(8);
  if (e.repetir === "anio") return fecha.slice(5) === e.inicio.slice(5);
  return fecha <= e.fin;
}

/** Eventos que ocurren en una fecha. */
export function eventosDelDia(lista: Evento[], fecha: ClaveFecha) {
  const delDia = lista.filter((e) => ocurreEl(e, fecha));
  // El día del aniversario no se muestra además el "cumplimos mes"
  const anuales = new Set(delDia.filter((e) => e.repetir === "anio").map((e) => e.categoria));
  return delDia
    .filter((e) => !(e.repetir === "mes" && anuales.has(e.categoria)))
    .sort((a, b) => (a.hora || "99").localeCompare(b.hora || "99"));
}

/** Próximas apariciones de los eventos desde una fecha (los repetidos salen en su próxima fecha). */
export function proximasFechas(lista: Evento[], desde: ClaveFecha, cuantos: number) {
  const salida: { evento: Evento; fecha: ClaveFecha }[] = [];
  for (const e of lista) {
    if (!e.repetir) {
      if (e.fin >= desde) salida.push({ evento: e, fecha: e.inicio < desde ? desde : e.inicio });
      continue;
    }
    // Busca la próxima fecha en la que se repite (máximo dentro de un año)
    const inicio = e.inicio > desde ? e.inicio : desde;
    let [a, m] = [Number(inicio.slice(0, 4)), Number(inicio.slice(5, 7))];
    for (let i = 0; i < 14; i++) {
      const candidata: ClaveFecha = e.repetir === "anio" ? `${a}-${e.inicio.slice(5)}` : `${a}-${String(m).padStart(2, "0")}-${e.inicio.slice(8)}`;
      if (candidata >= desde && esFechaReal(candidata) && eventosDelDia([e, ...lista.filter((x) => x.repetir === "anio")], candidata).includes(e)) {
        salida.push({ evento: e, fecha: candidata });
        break;
      }
      if (e.repetir === "anio") a++;
      else if (++m > 12) {
        a++;
        m = 1;
      }
    }
  }
  return salida
    .sort((x, y) => x.fecha.localeCompare(y.fecha) || (x.evento.hora || "99").localeCompare(y.evento.hora || "99"))
    .slice(0, cuantos);
}

function esFechaReal(clave: ClaveFecha) {
  const [a, m, d] = clave.split("-").map(Number);
  const f = new Date(a, m - 1, d);
  return f.getMonth() === m - 1 && f.getDate() === d;
}
