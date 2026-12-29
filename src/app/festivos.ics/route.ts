// Calendario de festivos de Colombia en formato iCalendar, para suscribirse desde Apple/Google Calendar.
import { aClave, deClave, sumarDias } from "@/lib/fechas";
import { festivosDelAnio } from "@/lib/festivos";

export const dynamic = "force-static";

const DESDE = 2024;
const HASTA = 2040;

const compacta = (clave: string) => clave.replaceAll("-", "");

export function GET() {
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Calendario CO//Festivos Colombia//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Festivos Colombia",
    "X-WR-TIMEZONE:America/Bogota",
    "REFRESH-INTERVAL;VALUE=DURATION:P7D",
  ];
  for (let anio = DESDE; anio <= HASTA; anio++) {
    for (const f of festivosDelAnio(anio)) {
      lineas.push(
        "BEGIN:VEVENT",
        `UID:festivo-${compacta(f.fecha)}@calendario-co`,
        `DTSTAMP:${DESDE}0101T000000Z`,
        `DTSTART;VALUE=DATE:${compacta(f.fecha)}`,
        `DTEND;VALUE=DATE:${compacta(aClave(sumarDias(deClave(f.fecha), 1)))}`,
        `SUMMARY:🇨🇴 ${f.nombre}`,
        "TRANSP:TRANSPARENT",
        "END:VEVENT",
      );
    }
  }
  lineas.push("END:VCALENDAR");
  return new Response(lineas.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
