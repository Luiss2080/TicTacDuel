/** Partidas guardadas y cálculos por jugador (balance, rachas, ELO, resumen para logros). */
import type { ResumenLogros } from './logros';
import type { Dificultad } from './minimax';
import { jugadasDeTexto, type Resultado } from './tablero';

export type Modo = 'duelo' | 'maquina' | 'torneo';

export type PartidaGuardada = {
  id: number;
  serie_id: number | null;
  modo: Modo;
  jugador_x: number | null;
  jugador_o: number | null;
  dificultad: Dificultad | null;
  empieza: 'X' | 'O';
  jugadas: string;
  resultado: Resultado;
  linea: string | null;
  duracion_seg: number;
  temporizador: number;
  elo_x_antes: number | null;
  elo_x_despues: number | null;
  elo_o_antes: number | null;
  elo_o_despues: number | null;
  creado_en: string;
};

export const MODOS: Record<Modo, { texto: string; icono: string }> = {
  duelo: { texto: 'Duelo', icono: 'people' },
  maquina: { texto: 'Contra la máquina', icono: 'hardware-chip' },
  torneo: { texto: 'Torneo', icono: 'trophy' },
};

export type Desenlace = 'victoria' | 'derrota' | 'empate';

/** Cómo le fue a un perfil en la partida (null si no jugó). */
export function desenlace(p: Pick<PartidaGuardada, 'jugador_x' | 'jugador_o' | 'resultado'>, jugadorId: number): Desenlace | null {
  const ficha = p.jugador_x === jugadorId ? 'X' : p.jugador_o === jugadorId ? 'O' : null;
  if (!ficha) return null;
  if (p.resultado === 'empate') return 'empate';
  return p.resultado === ficha ? 'victoria' : 'derrota';
}

export function balance(partidas: readonly PartidaGuardada[], jugadorId: number) {
  let victorias = 0;
  let derrotas = 0;
  let empates = 0;
  for (const p of partidas) {
    const d = desenlace(p, jugadorId);
    if (d === 'victoria') victorias++;
    else if (d === 'derrota') derrotas++;
    else if (d === 'empate') empates++;
  }
  const total = victorias + derrotas + empates;
  return { victorias, derrotas, empates, total, efectividad: total ? victorias / total : 0 };
}

/** Rachas de victorias seguidas (partidas en orden cronológico). */
export function rachas(partidas: readonly PartidaGuardada[], jugadorId: number) {
  let actual = 0;
  let mejor = 0;
  for (const p of partidas) {
    const d = desenlace(p, jugadorId);
    if (d == null) continue;
    actual = d === 'victoria' ? actual + 1 : 0;
    mejor = Math.max(mejor, actual);
  }
  return { actual, mejor };
}

/** ELO del perfil después de cada partida en que jugó (para el gráfico de evolución). */
export function evolucionElo(partidas: readonly PartidaGuardada[], jugadorId: number): number[] {
  return partidas.flatMap((p) => (p.jugador_x === jugadorId && p.elo_x_despues != null ? [p.elo_x_despues] : p.jugador_o === jugadorId && p.elo_o_despues != null ? [p.elo_o_despues] : []));
}

/** Cuántas veces se abrió en cada casilla (la primera jugada). */
export function aperturas(partidas: readonly PartidaGuardada[]): number[] {
  const c = Array<number>(9).fill(0);
  for (const p of partidas) {
    const primera = jugadasDeTexto(p.jugadas)[0];
    if (primera != null) c[primera]++;
  }
  return c;
}

/** Perfil humano en una partida contra la máquina y su ficha. */
export const humanoContraMaquina = (p: PartidaGuardada) => (p.jugador_x != null ? { id: p.jugador_x, ficha: 'X' as const } : p.jugador_o != null ? { id: p.jugador_o, ficha: 'O' as const } : null);

/** Arma el resumen para los logros a partir de todas las partidas de la cuenta (en orden cronológico). */
export function resumenParaLogros(
  partidas: readonly PartidaGuardada[],
  extra: { seriesGanadas: number; torneosTerminados: number; perfiles: { id: number; elo: number }[] },
): ResumenLogros {
  const victoriasMaquina: Record<Dificultad, number> = { facil: 0, media: 0, imposible: 0 };
  let empatesImposible = 0;
  let victoriaRelampago = false;
  let victoriasConTiempo = 0;
  for (const p of partidas) {
    if (p.modo === 'maquina' && p.dificultad) {
      const h = humanoContraMaquina(p);
      if (h && p.resultado === h.ficha) victoriasMaquina[p.dificultad]++;
      if (p.dificultad === 'imposible' && p.resultado === 'empate') empatesImposible++;
    }
    const ganoHumano = p.resultado !== 'empate' && (p.modo !== 'maquina' || humanoContraMaquina(p)?.ficha === p.resultado);
    if (ganoHumano && jugadasDeTexto(p.jugadas).length === 5) victoriaRelampago = true;
    if (ganoHumano && p.temporizador > 0) victoriasConTiempo++;
  }
  const mejorRacha = Math.max(0, ...extra.perfiles.map((j) => rachas(partidas, j.id).mejor));
  return {
    partidas: partidas.length,
    victoriasMaquina,
    empatesImposible,
    seriesGanadas: extra.seriesGanadas,
    torneosTerminados: extra.torneosTerminados,
    victoriaRelampago,
    mejorRacha,
    victoriasConTiempo,
    perfiles: extra.perfiles.length,
    eloMaximo: Math.max(0, ...extra.perfiles.map((j) => j.elo)),
  };
}
