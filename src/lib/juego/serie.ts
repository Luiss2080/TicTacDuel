import { rival, type Ficha, type Resultado } from './tablero';

/** Series al mejor de 1, 3 o 5 partidas. Los empates no suman. */
export type MejorDe = 1 | 3 | 5;

export const OPCIONES_MEJOR_DE: { valor: MejorDe; texto: string }[] = [
  { valor: 1, texto: 'Una partida' },
  { valor: 3, texto: 'Mejor de 3' },
  { valor: 5, texto: 'Mejor de 5' },
];

export const victoriasNecesarias = (m: MejorDe) => Math.floor(m / 2) + 1;

/** Tope de partidas para que una serie de puros empates termine (fuera de torneos). */
export const limitePartidas = (m: MejorDe) => m * 2 + 1;

export type EstadoSerie = {
  victoriasX: number;
  victoriasO: number;
  empates: number;
  jugadas: number;
  /** Ficha que ganó la serie, 'empate' si llegó al tope igualada, o null si sigue. */
  ganador: Resultado | null;
};

/**
 * Estado de la serie según los resultados de sus partidas. Con `muerteSubita` (torneos) no hay tope:
 * se sigue hasta que alguien gane.
 */
export function estadoSerie(resultados: readonly Resultado[], mejorDe: MejorDe, muerteSubita = false): EstadoSerie {
  const victoriasX = resultados.filter((r) => r === 'X').length;
  const victoriasO = resultados.filter((r) => r === 'O').length;
  const empates = resultados.length - victoriasX - victoriasO;
  const necesarias = victoriasNecesarias(mejorDe);
  let g: Resultado | null = null;
  if (victoriasX >= necesarias) g = 'X';
  else if (victoriasO >= necesarias) g = 'O';
  else if (resultados.length >= limitePartidas(mejorDe)) {
    if (victoriasX !== victoriasO) g = victoriasX > victoriasO ? 'X' : 'O';
    else if (!muerteSubita) g = 'empate';
  }
  return { victoriasX, victoriasO, empates, jugadas: resultados.length, ganador: g };
}

/** Quién empieza cada partida de la serie: se alterna, empezando por `primera`. */
export const quienEmpieza = (numeroPartida: number, primera: Ficha = 'X'): Ficha => (numeroPartida % 2 === 0 ? primera : rival(primera));

/** «Partida 2 de 3» o «Desempate» si ya se pasó del mejor de. */
export function etiquetaPartida(numero: number, mejorDe: MejorDe): string {
  if (mejorDe === 1 && numero === 1) return 'Partida única';
  return numero <= mejorDe ? `Partida ${numero} de ${mejorDe}` : `Desempate ${numero - mejorDe}`;
}
