/** Textos para compartir resultados por cualquier app (Share del sistema). */
import { Share } from 'react-native';

import { textoCambio } from './juego/elo';
import { serializar, tableroDesdeJugadas, type Ficha, type Resultado } from './juego/tablero';

/** Tablero en texto de 3 líneas: «X O X». */
export function tableroEnTexto(jugadas: readonly number[], empieza: Ficha): string {
  const s = serializar(tableroDesdeJugadas(jugadas, empieza)).replace(/-/g, '·');
  return [s.slice(0, 3), s.slice(3, 6), s.slice(6, 9)].map((f) => f.split('').join(' ')).join('\n');
}

export function textoResultado(d: {
  x: string;
  o: string;
  resultado: Resultado;
  jugadas: readonly number[];
  empieza: Ficha;
  victoriasX: number;
  victoriasO: number;
  eloX?: [number, number] | null;
  eloO?: [number, number] | null;
  serieGanador?: Resultado | null;
}): string {
  const titulo = d.resultado === 'empate' ? `Empate entre ${d.x} y ${d.o}` : `Ganó ${d.resultado === 'X' ? d.x : d.o} (${d.resultado})`;
  const elo = [d.eloX ? `${d.x}: ${d.eloX[1]} (${textoCambio(d.eloX[0], d.eloX[1])})` : null, d.eloO ? `${d.o}: ${d.eloO[1]} (${textoCambio(d.eloO[0], d.eloO[1])})` : null].filter(Boolean);
  const serie = d.serieGanador ? (d.serieGanador === 'empate' ? 'La serie terminó igualada.' : `${d.serieGanador === 'X' ? d.x : d.o} se lleva la serie.`) : null;
  return [
    `TicTacDuel · ${titulo}`,
    `Serie ${d.victoriasX} a ${d.victoriasO}`,
    serie,
    '',
    tableroEnTexto(d.jugadas, d.empieza),
    '',
    elo.length ? `ELO: ${elo.join(' · ')}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

export async function compartir(texto: string): Promise<void> {
  await Share.share({ message: texto });
}
