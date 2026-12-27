/** Puntos tipo ELO para el ranking local. Todos empiezan con 1000; K = 32 (24 desde 2000 puntos). */
export const ELO_INICIAL = 1000;

export type Marcador = 1 | 0.5 | 0;

/** Probabilidad esperada de que A gane a B. */
export const esperado = (a: number, b: number) => 1 / (1 + 10 ** ((b - a) / 400));

export const factorK = (elo: number) => (elo >= 2000 ? 24 : 32);

/** Nuevo ELO de A tras jugar contra B (1 gana, 0.5 empata, 0 pierde). Nunca baja de 100. */
export function nuevoElo(a: number, b: number, marcador: Marcador): number {
  return Math.max(100, Math.round(a + factorK(a) * (marcador - esperado(a, b))));
}

/** Actualiza a los dos jugadores de una partida. */
export function actualizarPareja(a: number, b: number, marcadorA: Marcador): { a: number; b: number } {
  return { a: nuevoElo(a, b, marcadorA), b: nuevoElo(b, a, (1 - marcadorA) as Marcador) };
}

/** Categoría para mostrar junto al ELO. */
export function categoria(elo: number): { nombre: string; tono: 'bronce' | 'plata' | 'oro' | 'diamante' } {
  if (elo >= 1300) return { nombre: 'Diamante', tono: 'diamante' };
  if (elo >= 1150) return { nombre: 'Oro', tono: 'oro' };
  if (elo >= 1000) return { nombre: 'Plata', tono: 'plata' };
  return { nombre: 'Bronce', tono: 'bronce' };
}

/** «+16» o «−8» para mostrar el cambio. */
export const textoCambio = (antes: number, despues: number) => {
  const d = despues - antes;
  return d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '±0';
};
