/** Fecha local en formato AAAA-MM-DD (sin desfase de zona horaria). */
export function hoyISO(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Fecha y hora local «AAAA-MM-DDTHH:MM:SS» (sin zona): ordena bien y se agrupa por el día local. */
export function ahoraLocal(fecha: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${hoyISO(fecha)}T${p(fecha.getHours())}:${p(fecha.getMinutes())}:${p(fecha.getSeconds())}`;
}

/** 75 -> «1 min 15 s»; 9 -> «9 s». */
export function formatearDuracion(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const resto = s % 60;
  return resto ? `${m} min ${resto} s` : `${m} min`;
}

/** Porcentaje entero: 0.666 -> «67 %». */
export const porcentaje = (v: number) => `${Math.round(v * 100)} %`;

/** Hora local «14:05» de una fecha guardada. */
export const horaCorta = (iso: string) => iso.slice(11, 16);
