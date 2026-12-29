# Calendario CO 🇨🇴

App personal para el celular:

- **Calendario** con todos los festivos de Colombia (Ley Emiliani, calculados para cualquier año) y eventos propios: fútbol, carreras, viajes, bici, cumpleaños…
- **Pendientes** para hoy y mañana (hacer / comprar); lo no hecho pasa como atrasado.
- **Gastos** por actividad, para saber cuánto se ha invertido en cada una.
- **Préstamos**: a quién se le prestó, abonos y cuánto deben.
- Suscripción de festivos para el Calendario de Apple (`/festivos.ics`).

Los datos se guardan en el dispositivo (localStorage). Hay copia de seguridad en "Más opciones".

**En línea:** https://jadieraristizabal.github.io/calendario-co/ — en el iPhone: Safari → Compartir → *Agregar a pantalla de inicio*.

## Desarrollo

```bash
npm install
npm run dev
```

Se publica sola en GitHub Pages con cada push a `main` (`.github/workflows/publicar.yml`).
