// Festivos de Colombia (Ley 51 de 1983, "Ley Emiliani").
import { aClave, sumarDias, type ClaveFecha } from "./fechas";

export type Festivo = { fecha: ClaveFecha; nombre: string };

/** Domingo de Pascua (algoritmo de Meeus/Jones/Butcher, calendario gregoriano). */
export function domingoDePascua(anio: number): Date {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anio, mes - 1, dia);
}

/** Si la fecha no cae en lunes, se pasa al lunes siguiente. */
function alLunes(d: Date) {
  return sumarDias(d, (8 - d.getDay()) % 7);
}

const cache = new Map<number, Festivo[]>();

export function festivosDelAnio(anio: number): Festivo[] {
  const guardado = cache.get(anio);
  if (guardado) return guardado;

  const fijo = (mes: number, dia: number) => new Date(anio, mes - 1, dia);
  const pascua = domingoDePascua(anio);
  const desdePascua = (dias: number) => sumarDias(pascua, dias);

  const lista: [Date, string][] = [
    // Fechas fijas
    [fijo(1, 1), "Año Nuevo"],
    [fijo(5, 1), "Día del Trabajo"],
    [fijo(7, 20), "Día de la Independencia"],
    [fijo(8, 7), "Batalla de Boyacá"],
    [fijo(12, 8), "Inmaculada Concepción"],
    [fijo(12, 25), "Navidad"],
    // Se pasan al lunes
    [alLunes(fijo(1, 6)), "Día de los Reyes Magos"],
    [alLunes(fijo(3, 19)), "Día de San José"],
    [alLunes(fijo(6, 29)), "San Pedro y San Pablo"],
    [alLunes(fijo(8, 15)), "La Asunción de la Virgen"],
    [alLunes(fijo(10, 12)), "Día de la Diversidad Étnica y Cultural"],
    [alLunes(fijo(11, 1)), "Todos los Santos"],
    [alLunes(fijo(11, 11)), "Independencia de Cartagena"],
    // Dependen de la Semana Santa
    [desdePascua(-3), "Jueves Santo"],
    [desdePascua(-2), "Viernes Santo"],
    [desdePascua(43), "Ascensión del Señor"],
    [desdePascua(64), "Corpus Christi"],
    [desdePascua(71), "Sagrado Corazón de Jesús"],
  ];

  // A veces dos festivos caen el mismo lunes (ej. 30 de junio de 2025): se unen en uno
  const porFecha = new Map<ClaveFecha, string>();
  for (const [d, nombre] of lista) {
    const clave = aClave(d);
    const previo = porFecha.get(clave);
    porFecha.set(clave, previo ? `${previo} y ${nombre}` : nombre);
  }
  const festivos = [...porFecha]
    .map(([fecha, nombre]) => ({ fecha, nombre }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  cache.set(anio, festivos);
  return festivos;
}

/** Mapa fecha → nombre del festivo, para buscar rápido. */
export function mapaFestivos(...anios: number[]) {
  const mapa = new Map<ClaveFecha, string>();
  for (const anio of anios) for (const f of festivosDelAnio(anio)) mapa.set(f.fecha, f.nombre);
  return mapa;
}
