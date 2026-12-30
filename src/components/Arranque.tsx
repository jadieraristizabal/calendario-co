"use client";

import { useEffect } from "react";
import { aClave, deClave, fechaLarga, sumarDias, type ClaveFecha } from "@/lib/fechas";
import { eventos, eventosDelDia, type Evento } from "@/lib/eventos";
import { gastos, pendientes, type Gasto } from "@/lib/finanzas";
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

// Las 7 carreras de 2026 (CNA, Autódromo de Tocancipá, y Bucaramanga) con lo invertido antes de cada una.
type Carrera = { nombre: string; titulo?: string; inicio: ClaveFecha; fin?: ClaveFecha; lugar: string; gastos: [ClaveFecha, number, string][] };
const CARRERAS_2026: Carrera[] = [
  { nombre: "Los 100 Minutos", inicio: "2026-03-14", lugar: "CNA · Tocancipá", gastos: [["2026-03-12", 15_000_000, "Compra"], ["2026-03-27", 15_000_000, "Desarrollo"]] },
  { nombre: "Bucaramanga", titulo: "Carrera Bucaramanga", inicio: "2026-04-24", lugar: "Bucaramanga", gastos: [["2026-04-14", 10_000_000, "Desarrollo"], ["2026-04-24", 15_000_000, "Inversión"]] },
  { nombre: "Las 60 Vueltas", inicio: "2026-05-09", lugar: "CNA · Tocancipá", gastos: [["2026-05-04", 4_000_000, "Inversión"], ["2026-05-20", 30_000_000, "Inversión"]] },
  { nombre: "Las 3 Horas de Bogotá", inicio: "2026-07-11", lugar: "CNA · Tocancipá", gastos: [["2026-06-26", 15_000_000, "Inversión"], ["2026-07-10", 5_000_000, "Inversión"]] },
  { nombre: "Reto Triple Tortugas", inicio: "2026-09-05", lugar: "CNA · Tocancipá", gastos: [["2026-08-18", 31_000_000, "Inversión"]] },
  { nombre: "La Doble 100", inicio: "2026-10-24", lugar: "CNA · Tocancipá", gastos: [["2026-10-19", 10_000_000, "Inversión"], ["2026-10-19", 15_000_000, "Inversión"]] },
  { nombre: "Las 6 Horas", inicio: "2026-12-04", fin: "2026-12-05", lugar: "CNA · Tocancipá", gastos: [["2026-12-06", 15_000_000, "Inversión"]] },
];
const GASTOS_POR_CARRERA = 1_500_000;

// Bicicletas compradas en 2026
const BICIS_2026: Gasto[] = [
  { id: "bici26-specialized-montana", actividad: "Bici", concepto: "Specialized Turbo de montaña", valor: 27_000_000, fecha: "2026-02-26" },
  { id: "bici26-factor", actividad: "Bici", concepto: "Factor", valor: 54_000_000, fecha: "2026-05-25" },
  { id: "bici26-specialized-turbo", actividad: "Bici", concepto: "Specialized Turbo", valor: 28_000_000, fecha: "2026-07-22" },
];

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
      corregirCarreras2026();
      sembrarGastos("calendario-co:bicis-2026", BICIS_2026);
      renombrar("Carrera 2 · Bucaramanga", "Carrera Bucaramanga");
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

/** Quita la versión anterior (12 carreras) y carga una sola vez las 7 carreras con sus gastos. */
function corregirCarreras2026() {
  const marca = "calendario-co:carreras-2026-v2";
  if (localStorage.getItem(marca)) return;
  const viejo = (id: string) => /^carrera-2026-\d+(-inversion|-gastos)?$/.test(id);
  eventos.leer().filter((e) => viejo(e.id)).forEach((e) => eventos.borrar(e.id));
  gastos.leer().filter((g) => viejo(g.id)).forEach((g) => gastos.borrar(g.id));

  const idsEventos = new Set(eventos.leer().map((e) => e.id));
  const idsGastos = new Set(gastos.leer().map((g) => g.id));
  CARRERAS_2026.forEach((c, i) => {
    const n = i + 1;
    const id = `carrera26-${n}`;
    const titulo = c.titulo ?? `Carrera ${n} · ${c.nombre}`;
    if (!idsEventos.has(id))
      eventos.guardar({ id, titulo, categoria: "carros", inicio: c.inicio, fin: c.fin ?? c.inicio, hora: "", notas: c.lugar });
    c.gastos.forEach(([fecha, valor, concepto], j) => {
      const idGasto = `${id}-${j + 1}`;
      if (!idsGastos.has(idGasto)) gastos.guardar({ id: idGasto, actividad: "Carro", concepto: `${titulo} · ${concepto}`, valor, fecha });
    });
    if (!idsGastos.has(`${id}-gastos`))
      gastos.guardar({ id: `${id}-gastos`, actividad: "Carro", concepto: `${titulo} · Gastos`, valor: GASTOS_POR_CARRERA, fecha: c.inicio });
  });
  localStorage.setItem(marca, "1");
}

/** Agrega una sola vez una lista de gastos (sin repetir los que ya estén). */
function sembrarGastos(marca: string, lista: Gasto[]) {
  if (localStorage.getItem(marca)) return;
  const ids = new Set(gastos.leer().map((g) => g.id));
  for (const g of lista) if (!ids.has(g.id)) gastos.guardar(g);
  localStorage.setItem(marca, "1");
}

/** Cambia un nombre en eventos y gastos (si todavía tiene el nombre viejo). */
function renombrar(viejo: string, nuevo: string) {
  for (const e of eventos.leer()) if (e.titulo === viejo) eventos.guardar({ ...e, titulo: nuevo });
  for (const g of gastos.leer())
    if (g.concepto.startsWith(`${viejo} · `)) gastos.guardar({ ...g, concepto: nuevo + g.concepto.slice(viejo.length) });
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
