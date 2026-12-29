// Utilidades de fechas. Las fechas se manejan como texto "AAAA-MM-DD" (sin horas ni zonas horarias).

export type ClaveFecha = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function aClave(d: Date): ClaveFecha {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function deClave(clave: ClaveFecha): Date {
  const [a, m, d] = clave.split("-").map(Number);
  return new Date(a, m - 1, d);
}

export function sumarDias(d: Date, dias: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias);
}

export function diasEntre(desde: ClaveFecha, hasta: ClaveFecha) {
  return Math.round((deClave(hasta).getTime() - deClave(desde).getTime()) / 86_400_000);
}

export const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** "lunes 12 de enero" */
export function fechaLarga(clave: ClaveFecha, conAnio = false) {
  const d = deClave(clave);
  const texto = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  return conAnio ? `${texto} de ${d.getFullYear()}` : texto;
}

/** Las 6 semanas (lunes a domingo) que se muestran en la cuadrícula del mes. */
export function semanasDelMes(anio: number, mes: number): Date[][] {
  const primero = new Date(anio, mes, 1);
  const desfase = (primero.getDay() + 6) % 7; // lunes = 0
  const inicio = sumarDias(primero, -desfase);
  return Array.from({ length: 6 }, (_, s) =>
    Array.from({ length: 7 }, (_, d) => sumarDias(inicio, s * 7 + d)),
  );
}
