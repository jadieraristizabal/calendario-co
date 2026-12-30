"use client";

import { useEffect } from "react";
import { aClave, deClave, fechaLarga, sumarDias, type ClaveFecha } from "@/lib/fechas";
import { eventos, eventosDelDia, type Evento } from "@/lib/eventos";
import { gastos, pendientes } from "@/lib/finanzas";
import { useHoy } from "@/lib/hoy";
import { nube, useSesion } from "@/lib/sesion";

const FECHAS_PAREJA: Evento[] = [
  {
    id: "pareja-mes",
    titulo: "Cumplimos mes con mi esposa",
    categoria: "pareja",
    inicio: "2026-01-21",
    fin: "2026-01-21",
    hora: "",
    notas: "Comprarle un detalle 🎁",
    repetir: "mes",
  },
  {
    id: "pareja-anio",
    titulo: "Aniversario con mi esposa",
    categoria: "pareja",
    inicio: "2026-10-21",
    fin: "2026-10-21",
    hora: "",
    notas: "Cumplimos año: comprarle un regalo 🎁",
    repetir: "anio",
  },
];

// Gastos del carro de carreras 2026 (pasados del cuaderno). Cada carrera lleva además $1.500.000 de gastos.
const CARRERAS_2026: [ClaveFecha, number, string][] = [
  ["2026-03-12", 15_000_000, "Compra"],
  ["2026-03-27", 15_000_000, "Desarrollo"],
  ["2026-04-14", 10_000_000, "Desarrollo"],
  ["2026-04-24", 15_000_000, "Inversión"],
  ["2026-05-04", 4_000_000, "Inversión"],
  ["2026-05-20", 30_000_000, "Inversión"],
  ["2026-06-26", 15_000_000, "Inversión"],
  ["2026-07-10", 5_000_000, "Inversión"],
  ["2026-08-18", 31_000_000, "Inversión"],
  ["2026-10-19", 10_000_000, "Inversión"],
  ["2026-10-19", 15_000_000, "Inversión"],
  ["2026-12-06", 15_000_000, "Inversión"],
];
const GASTOS_POR_CARRERA = 1_500_000;

/** Tareas que corren al abrir la app: conectar la nube y crear recordatorios. */
export function Arranque() {
  const hoy = useHoy();
  const sesion = useSesion();

  useEffect(() => {
    void nube();
  }, []);

  useEffect(() => {
    if (!hoy || !sesion.listo) return;
    // Espera un momento para que primero lleguen los datos de la nube
    const t = setTimeout(() => {
      sembrarFechasPareja();
      sembrarCarreras2026();
      crearRecordatorios(hoy);
    }, 4000);
    return () => clearTimeout(t);
  }, [hoy, sesion.listo, sesion.correo]);

  return null;
}

/** Agrega una sola vez los días con la esposa (cada 21 y el aniversario el 21 de octubre). */
function sembrarFechasPareja() {
  const marca = "calendario-co:sembrado-pareja";
  if (localStorage.getItem(marca)) return;
  const ids = new Set(eventos.leer().map((e) => e.id));
  for (const e of FECHAS_PAREJA) if (!ids.has(e.id)) eventos.guardar(e);
  localStorage.setItem(marca, "1");
}

/** Agrega una sola vez las 12 carreras de 2026: en el calendario y en Gastos → Carro. */
function sembrarCarreras2026() {
  const marca = "calendario-co:sembrado-carreras-2026";
  if (localStorage.getItem(marca)) return;
  const idsEventos = new Set(eventos.leer().map((e) => e.id));
  const idsGastos = new Set(gastos.leer().map((g) => g.id));
  CARRERAS_2026.forEach(([fecha, valor, concepto], i) => {
    const n = i + 1;
    const id = `carrera-2026-${n}`;
    if (!idsEventos.has(id))
      eventos.guardar({ id, titulo: `Carrera ${n}`, categoria: "carros", inicio: fecha, fin: fecha, hora: "", notas: "" });
    if (!idsGastos.has(`${id}-inversion`))
      gastos.guardar({ id: `${id}-inversion`, actividad: "Carro", concepto: `Carrera ${n} · ${concepto}`, valor, fecha });
    if (!idsGastos.has(`${id}-gastos`))
      gastos.guardar({ id: `${id}-gastos`, actividad: "Carro", concepto: `Carrera ${n} · Gastos`, valor: GASTOS_POR_CARRERA, fecha });
  });
  localStorage.setItem(marca, "1");
}

/** La víspera de una fecha ❤️ aparece en Pendientes "comprar un detalle". */
function crearRecordatorios(hoy: ClaveFecha) {
  const marca = "calendario-co:recordatorios";
  const hechos = new Set<string>(JSON.parse(localStorage.getItem(marca) ?? "[]"));
  const existentes = new Set(pendientes.leer().map((p) => p.id));
  const lista = eventos.leer();
  for (const fecha of [hoy, aClave(sumarDias(deClave(hoy), 1))]) {
    for (const e of eventosDelDia(lista, fecha).filter((x) => x.categoria === "pareja")) {
      const id = `detalle-${e.id}-${fecha}`;
      if (hechos.has(id) || existentes.has(id)) continue;
      const cuando = fecha === hoy ? "hoy" : `mañana, ${fechaLarga(fecha)}`;
      pendientes.guardar({
        id,
        texto: `🎁 Detalle para mi esposa: ${e.titulo.toLowerCase()} ${cuando}`,
        tipo: "comprar",
        fecha: fecha === hoy ? hoy : aClave(sumarDias(deClave(fecha), -1)),
        hecho: false,
      });
      hechos.add(id);
    }
  }
  localStorage.setItem(marca, JSON.stringify([...hechos].slice(-50)));
}
