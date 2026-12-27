/** Torneos locales de eliminación directa con 4 u 8 jugadores. */
export type Tamano = 4 | 8;

export type Cruce = {
  ronda: number;
  posicion: number;
  a: number | null;
  b: number | null;
  ganador: number | null;
};

export const rondasDe = (n: Tamano) => (n === 4 ? 2 : 3);

/** Nombre de la ronda contando desde la final. */
export function nombreRonda(ronda: number, tamano: Tamano): string {
  const faltan = rondasDe(tamano) - ronda;
  if (faltan === 0) return 'Final';
  if (faltan === 1) return 'Semifinales';
  return 'Cuartos de final';
}

/** Orden de siembra clásico: el 1 contra el último, y los mejores en lados opuestos de la llave. */
const SIEMBRA: Record<Tamano, number[]> = { 4: [0, 3, 1, 2], 8: [0, 7, 3, 4, 1, 6, 2, 5] };

/**
 * Arma la llave completa. Si `porElo` se ordena por ELO (mayor primero) y se siembra; si no, se mezcla
 * al azar. Devuelve todos los cruces: la primera ronda con jugadores y las siguientes vacías.
 */
export function generarLlave(jugadores: { id: number; elo: number }[], porElo: boolean, azar: () => number = Math.random): Cruce[] {
  const n = jugadores.length;
  if (n !== 4 && n !== 8) throw new Error('El torneo necesita 4 u 8 jugadores');
  if (new Set(jugadores.map((j) => j.id)).size !== n) throw new Error('Hay jugadores repetidos');
  let orden: number[];
  if (porElo) {
    const ordenados = [...jugadores].sort((x, y) => y.elo - x.elo).map((j) => j.id);
    orden = SIEMBRA[n].map((i) => ordenados[i]);
  } else {
    orden = jugadores.map((j) => j.id);
    for (let i = orden.length - 1; i > 0; i--) {
      const k = Math.floor(azar() * (i + 1));
      [orden[i], orden[k]] = [orden[k], orden[i]];
    }
  }
  const cruces: Cruce[] = [];
  for (let p = 0; p < n / 2; p++) cruces.push({ ronda: 1, posicion: p, a: orden[p * 2], b: orden[p * 2 + 1], ganador: null });
  let enRonda = n / 4;
  for (let r = 2; enRonda >= 1; r++, enRonda /= 2) {
    for (let p = 0; p < enRonda; p++) cruces.push({ ronda: r, posicion: p, a: null, b: null, ganador: null });
  }
  return cruces;
}

/** Registra el ganador de un cruce y lo pasa al cruce siguiente. Devuelve una copia. */
export function registrarGanador(cruces: readonly Cruce[], ronda: number, posicion: number, ganador: number): Cruce[] {
  const copia = cruces.map((c) => ({ ...c }));
  const actual = copia.find((c) => c.ronda === ronda && c.posicion === posicion);
  if (!actual) throw new Error('Ese cruce no existe');
  if (actual.ganador != null) throw new Error('Ese cruce ya terminó');
  if (ganador !== actual.a && ganador !== actual.b) throw new Error('El ganador no juega este cruce');
  actual.ganador = ganador;
  const siguiente = copia.find((c) => c.ronda === ronda + 1 && c.posicion === Math.floor(posicion / 2));
  if (siguiente) {
    if (posicion % 2 === 0) siguiente.a = ganador;
    else siguiente.b = ganador;
  }
  return copia;
}

/** El próximo cruce listo para jugar (con los dos jugadores y sin ganador). */
export const proximoCruce = (cruces: readonly Cruce[]) =>
  [...cruces].sort((x, y) => x.ronda - y.ronda || x.posicion - y.posicion).find((c) => c.a != null && c.b != null && c.ganador == null) ?? null;

/** Campeón (ganador de la final) o null. */
export function campeon(cruces: readonly Cruce[]): number | null {
  const ultima = Math.max(...cruces.map((c) => c.ronda));
  return cruces.find((c) => c.ronda === ultima)?.ganador ?? null;
}

/** Cuántos cruces se jugaron y cuántos hay en total. */
export const avance = (cruces: readonly Cruce[]) => ({ jugados: cruces.filter((c) => c.ganador != null).length, total: cruces.length });
