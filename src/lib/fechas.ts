import { hoyISO } from './format';

/** Saludo según la hora local. */
export function saludo(fecha: Date = new Date()): string {
  const hora = fecha.getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** true si el texto es una fecha real con formato AAAA-MM-DD. */
export function esFechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

/** AAAA-MM-DD -> DD/MM/AAAA. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

/** AAAA-MM-DD -> Date local (mediodía, para evitar saltos por zona horaria). */
export function fechaDeISO(iso: string): Date {
  const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number);
  return new Date(anio, mes - 1, dia, 12);
}

/** Suma (o resta) días a una fecha AAAA-MM-DD. */
export function sumarDias(iso: string, dias: number): string {
  const f = fechaDeISO(iso);
  f.setDate(f.getDate() + dias);
  return hoyISO(f);
}

/** Suma meses; si el día no existe en el mes de destino se usa el último día (31/01 + 1 mes = 28/02). */
export function sumarMeses(iso: string, meses: number): string {
  const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number);
  const destino = new Date(anio, mes - 1 + meses, 1, 12);
  const ultimo = new Date(destino.getFullYear(), destino.getMonth() + 1, 0).getDate();
  destino.setDate(Math.min(dia, ultimo));
  return hoyISO(destino);
}

/** Días de `desde` a `hasta` (negativo si `hasta` es anterior). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((fechaDeISO(hasta).getTime() - fechaDeISO(desde).getTime()) / 86400000);
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

/** "lunes 14/12/2026". */
export function fechaLarga(iso: string): string {
  return `${DIAS[fechaDeISO(iso).getDay()]} ${fechaCorta(iso)}`;
}

/** "14 dic 2026". */
export function fechaMedia(iso: string): string {
  const f = fechaDeISO(iso);
  return `${f.getDate()} ${MESES[f.getMonth()]} ${f.getFullYear()}`;
}

/** Texto relativo corto: «hoy», «mañana», «en 3 días», «hace 2 días». */
export function cuando(iso: string, hoy: string): string {
  const d = diasEntre(hoy, iso);
  if (d === 0) return 'hoy';
  if (d === 1) return 'mañana';
  if (d === -1) return 'ayer';
  return d > 0 ? `en ${d} días` : `hace ${-d} días`;
}
