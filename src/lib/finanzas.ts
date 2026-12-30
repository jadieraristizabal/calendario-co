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

// ---------- Ingresos ----------

export type Ingreso = {
  id: string;
  fuente: string; // ej. "Parqueadero", "Sueldo"
  concepto: string; // opcional
  valor: number;
  fecha: ClaveFecha;
};

export const ingresos = crearAlmacen<Ingreso>("calendario-co:ingresos");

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

export type Firma = {
  imagen: string; // dibujo de la firma (PNG en base64)
  nombre: string; // quién firmó
  fechaHora: string; // cuándo firmó, "AAAA-MM-DD HH:MM"
};

export type Movimiento = {
  id: string;
  fecha: ClaveFecha;
  valor: number;
  tipo: "aporte" | "recibido"; // aporte = le di plata; recibido = me dio ganancia
  nota: string;
  meses?: string[]; // meses que cubre el aporte, "AAAA-MM"
  firma?: Firma; // una vez firmado, el movimiento no se puede borrar ni cambiar
};

export type Negocio = {
  id: string;
  nombre: string; // ej. "Negocio con mi hermana"
  socio: string; // con quién
  movimientos: Movimiento[];
};

export const negocios = crearAlmacen<Negocio>("calendario-co:negocios");

/**
 * Guarda un negocio protegiendo los aportes firmados: aunque la versión nueva
 * los quite o los cambie, se conservan exactamente como se firmaron.
 */
export function guardarNegocio(n: Negocio) {
  const previo = negocios.leer().find((x) => x.id === n.id);
  const firmados = previo?.movimientos.filter((m) => m.firma) ?? [];
  const idsFirmados = new Set(firmados.map((m) => m.id));
  negocios.guardar({ ...n, movimientos: [...firmados, ...n.movimientos.filter((m) => !idsFirmados.has(m.id))] });
}

/** Un negocio con aportes firmados no se puede borrar. Devuelve si se borró. */
export function borrarNegocio(id: string) {
  const n = negocios.leer().find((x) => x.id === id);
  if (n?.movimientos.some((m) => m.firma)) return false;
  negocios.borrar(id);
  return true;
}

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** ["2027-01","2027-02","2027-03"] → "Ene–Mar 2027" */
export function textoMeses(meses: string[]) {
  const porAnio = new Map<string, number[]>();
  for (const m of [...new Set(meses)].sort()) {
    const [a, mm] = m.split("-");
    porAnio.set(a, [...(porAnio.get(a) ?? []), Number(mm) - 1]);
  }
  const partes = [...porAnio].map(([anio, lista]) => {
    const tramos: string[] = [];
    for (let i = 0; i < lista.length; i++) {
      let j = i;
      while (j + 1 < lista.length && lista[j + 1] === lista[j] + 1) j++;
      tramos.push(i === j ? MESES_CORTOS[lista[i]] : `${MESES_CORTOS[lista[i]]}–${MESES_CORTOS[lista[j]]}`);
      i = j;
    }
    return `${tramos.join(", ")} ${anio}`;
  });
  const texto = partes.join(" · ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Mes siguiente a "AAAA-MM". */
export function mesSiguiente(mes: string, n = 1) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(a, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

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
  const mesesPagados = [...new Set(aportes.flatMap((m) => m.meses ?? []))].sort();
  const pagadoHasta = mesesPagados.at(-1) ?? null;
  return { aportado, recibido, ultimo, cadaDias, cantidad: aportes.length, mesesPagados, pagadoHasta };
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
