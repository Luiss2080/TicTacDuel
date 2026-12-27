import { casillasLibres, ganador, jugar, LINEAS, resultado, rival, type Ficha, type Tablero } from './tablero';

export type Dificultad = 'facil' | 'media' | 'imposible';

export const DIFICULTADES: { valor: Dificultad; texto: string; detalle: string; elo: number }[] = [
  { valor: 'facil', texto: 'Fácil', detalle: 'Juega casi al azar', elo: 800 },
  { valor: 'media', texto: 'Media', detalle: 'Gana y bloquea cuando lo ve', elo: 1100 },
  { valor: 'imposible', texto: 'Imposible', detalle: 'Minimax: nunca pierde', elo: 1500 },
];

/** ELO fijo de la máquina en cada dificultad (para el ranking de quien la enfrenta). */
export const eloMaquina = (d: Dificultad) => DIFICULTADES.find((x) => x.valor === d)?.elo ?? 1100;

/**
 * Minimax con poda alfa-beta. Puntúa +10 − profundidad si gana `yo`, −10 + profundidad si gana el rival
 * y 0 en empate: así prefiere ganar rápido y perder lo más tarde posible.
 */
export function minimax(t: Tablero, turno: Ficha, yo: Ficha, profundidad = 0, alfa = -Infinity, beta = Infinity): number {
  const r = resultado(t);
  if (r === yo) return 10 - profundidad;
  if (r === 'empate') return 0;
  if (r) return profundidad - 10;
  const maximiza = turno === yo;
  let mejor = maximiza ? -Infinity : Infinity;
  for (const i of casillasLibres(t)) {
    const v = minimax(jugar(t, i, turno), rival(turno), yo, profundidad + 1, alfa, beta);
    if (maximiza) {
      mejor = Math.max(mejor, v);
      alfa = Math.max(alfa, v);
    } else {
      mejor = Math.min(mejor, v);
      beta = Math.min(beta, v);
    }
    if (beta <= alfa) break;
  }
  return mejor;
}

/** Todas las jugadas con el mejor puntaje minimax (para variar entre partidas sin jugar peor). */
export function mejoresJugadas(t: Tablero, f: Ficha): number[] {
  let mejor = -Infinity;
  let lista: number[] = [];
  for (const i of casillasLibres(t)) {
    const v = minimax(jugar(t, i, f), rival(f), f, 1);
    if (v > mejor) {
      mejor = v;
      lista = [i];
    } else if (v === mejor) lista.push(i);
  }
  return lista;
}

/** Casilla que completa una línea de `f` (para ganar o para bloquear), o null. */
export function jugadaQueCierra(t: Tablero, f: Ficha): number | null {
  for (const [a, b, c] of LINEAS) {
    const linea = [t[a], t[b], t[c]];
    if (linea.filter((x) => x === f).length === 2 && linea.includes(null)) return [a, b, c][linea.indexOf(null)];
  }
  return null;
}

const elegir = (lista: number[], azar: () => number) => lista[Math.floor(azar() * lista.length) % lista.length];

/**
 * Jugada de la máquina.
 * - Fácil: gana si lo tiene a un toque la mitad de las veces; si no, al azar.
 * - Media: gana si puede, bloquea si debe, y si no mezcla jugada perfecta (60 %) y azar.
 * - Imposible: minimax completo; nunca pierde.
 */
export function jugadaMaquina(t: Tablero, f: Ficha, d: Dificultad, azar: () => number = Math.random): number {
  const libres = casillasLibres(t);
  if (!libres.length || ganador(t)) return -1;
  if (d === 'imposible') return elegir(mejoresJugadas(t, f), azar);
  const ganar = jugadaQueCierra(t, f);
  if (d === 'facil') return ganar != null && azar() < 0.5 ? ganar : elegir(libres, azar);
  if (ganar != null) return ganar;
  const bloquear = jugadaQueCierra(t, rival(f));
  if (bloquear != null) return bloquear;
  return azar() < 0.6 ? elegir(mejoresJugadas(t, f), azar) : elegir(libres, azar);
}

/** Pista para el jugador humano: la mejor jugada según minimax. */
export const pista = (t: Tablero, f: Ficha) => mejoresJugadas(t, f)[0] ?? -1;
