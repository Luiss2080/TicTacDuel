/** Agrupado por fecha y búsqueda sin tildes para el historial de partidas. */
import { diasEntre, fechaDeISO } from './fechas';

export const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Título del grupo de fecha: Hoy, Ayer, Esta semana, o «diciembre 2026». */
export function tituloFecha(iso: string, hoy: string): string {
  const d = diasEntre(iso.slice(0, 10), hoy);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Ayer';
  if (d > 1 && d < 7) return 'Esta semana';
  const f = fechaDeISO(iso);
  return `${MESES[f.getMonth()]} ${f.getFullYear()}`.replace(/^./, (c) => c.toUpperCase());
}

/** Agrupa una lista ya ordenada conservando el orden. */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string): { titulo: string; items: T[] }[] {
  const grupos: { titulo: string; items: T[] }[] = [];
  for (const m of lista) {
    const titulo = tituloFecha(m.fecha, hoy);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.titulo === titulo) ultimo.items.push(m);
    else grupos.push({ titulo, items: [m] });
  }
  return grupos;
}
