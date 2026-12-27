/** Cálculos de las pantallas de estadísticas: partidas por día, resultados y porciones de la dona. */
export type Barra = { clave: string; etiqueta: string; valor: number; meta?: number; resaltada?: boolean };

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

/** Partidas por día en los últimos `dias` días (incluye los días sin partidas en cero). */
export function porDia(partidas: { creado_en: string }[], hoy: string, dias = 7): Barra[] {
  const suma = new Map<string, number>();
  for (const p of partidas) suma.set(p.creado_en.slice(0, 10), (suma.get(p.creado_en.slice(0, 10)) ?? 0) + 1);
  const [a, m, d] = hoy.split('-').map(Number);
  const res: Barra[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const f = new Date(a, m - 1, d - i, 12);
    const clave = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
    res.push({ clave, etiqueta: `${f.getDate()} ${MESES[f.getMonth()]}`, valor: suma.get(clave) ?? 0, resaltada: i === 0 });
  }
  return res;
}

export type Porcion = { clave: string; texto: string; valor: number; color: string };

/** Porciones de la dona de resultados (solo las que tienen valor). */
export function porcionesResultados(c: { victorias: number; empates: number; derrotas: number }): Porcion[] {
  return [
    { clave: 'victoria', texto: 'Victorias', valor: c.victorias, color: '#16a34a' },
    { clave: 'empate', texto: 'Empates', valor: c.empates, color: '#f59e0b' },
    { clave: 'derrota', texto: 'Derrotas', valor: c.derrotas, color: '#ef4444' },
  ].filter((x) => x.valor > 0);
}

/** Ángulos de cada porción (0 a 1) para dibujar la dona. */
export function arcos(porciones: { valor: number }[]): { inicio: number; fin: number }[] {
  const total = porciones.reduce((s, p) => s + p.valor, 0);
  let inicio = 0;
  return porciones.map((p) => {
    const fin = total ? inicio + p.valor / total : inicio;
    const arco = { inicio, fin };
    inicio = fin;
    return arco;
  });
}

/** Valor máximo de una serie para escalar las barras (nunca cero). */
export const maximo = (barras: Barra[]) => Math.max(1, ...barras.map((b) => Math.max(b.valor, b.meta ?? 0)));

/** Resumen de la cuenta: quién gana más (X u O), ventaja de empezar y duración media. */
export function resumenGeneral(partidas: { resultado: string; empieza: string; duracion_seg: number; modo: string }[]) {
  const total = partidas.length;
  const x = partidas.filter((p) => p.resultado === 'X').length;
  const o = partidas.filter((p) => p.resultado === 'O').length;
  const conGanador = x + o;
  const ganaQuienEmpieza = partidas.filter((p) => p.resultado !== 'empate' && p.resultado === p.empieza).length;
  return {
    total,
    x,
    o,
    empates: total - conGanador,
    ventajaInicio: conGanador ? ganaQuienEmpieza / conGanador : 0,
    duracionMedia: total ? partidas.reduce((s, p) => s + p.duracion_seg, 0) / total : 0,
    porModo: { duelo: partidas.filter((p) => p.modo === 'duelo').length, maquina: partidas.filter((p) => p.modo === 'maquina').length, torneo: partidas.filter((p) => p.modo === 'torneo').length },
  };
}
