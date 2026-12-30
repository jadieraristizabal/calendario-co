"use client";

import { useEffect } from "react";
import { aClave, deClave, fechaLarga, sumarDias, type ClaveFecha } from "@/lib/fechas";
import { eventos, eventosDelDia, type Evento } from "@/lib/eventos";
import { pendientes } from "@/lib/finanzas";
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
