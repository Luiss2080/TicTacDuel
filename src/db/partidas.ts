/** Series y partidas: crear, registrar con ELO, revancha e historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';
import { actualizarPareja, nuevoElo, type Marcador } from '../lib/juego/elo';
import { eloMaquina, type Dificultad } from '../lib/juego/minimax';
import type { Modo, PartidaGuardada } from '../lib/juego/partida';
import { estadoSerie, type MejorDe } from '../lib/juego/serie';
import type { Ficha, Resultado } from '../lib/juego/tablero';
import { cerrarCruce } from './torneos';

export type Serie = {
  id: number;
  modo: Modo;
  mejor_de: MejorDe;
  jugador_x: number | null;
  jugador_o: number | null;
  dificultad: Dificultad | null;
  temporizador: number;
  torneo_id: number | null;
  ronda: number | null;
  posicion: number | null;
  ganador: Resultado | null;
  estado: 'en_curso' | 'terminada' | 'abandonada';
  creado_en: string;
  nombre_x: string | null;
  nombre_o: string | null;
  icono_x: string | null;
  icono_o: string | null;
  color_x: string | null;
  color_o: string | null;
  elo_x: number | null;
  elo_o: number | null;
};

const SELECT_SERIE = `SELECT s.*, jx.nombre AS nombre_x, jo.nombre AS nombre_o, jx.icono AS icono_x, jo.icono AS icono_o, jx.color AS color_x, jo.color AS color_o, jx.elo AS elo_x, jo.elo AS elo_o
  FROM series s LEFT JOIN jugadores jx ON jx.id = s.jugador_x LEFT JOIN jugadores jo ON jo.id = s.jugador_o`;

export type NuevaSerie = { modo: Modo; mejorDe: MejorDe; x: number | null; o: number | null; dificultad?: Dificultad | null; temporizador: number; torneoId?: number; ronda?: number; posicion?: number };

export async function crearSerie(db: SQLiteDatabase, usuarioId: number, d: NuevaSerie): Promise<number> {
  if (d.modo === 'maquina' ? (d.x == null) === (d.o == null) || !d.dificultad : d.x == null || d.o == null) throw new Error('Elige a los jugadores');
  if (d.x != null && d.x === d.o) throw new Error('Elige dos jugadores distintos');
  const r = await db.runAsync(
    'INSERT INTO series (usuario_id, modo, mejor_de, jugador_x, jugador_o, dificultad, temporizador, torneo_id, ronda, posicion, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    usuarioId, d.modo, d.mejorDe, d.x, d.o, d.dificultad ?? null, d.temporizador, d.torneoId ?? null, d.ronda ?? null, d.posicion ?? null, ahoraLocal(),
  );
  return r.lastInsertRowId;
}

export function obtenerSerie(db: SQLiteDatabase, usuarioId: number, id: number): Promise<Serie | null> {
  return db.getFirstAsync<Serie>(`${SELECT_SERIE} WHERE s.id = ? AND s.usuario_id = ?`, id, usuarioId);
}

export async function resultadosDeSerie(db: SQLiteDatabase, serieId: number): Promise<Resultado[]> {
  return (await db.getAllAsync<{ resultado: Resultado }>('SELECT resultado FROM partidas WHERE serie_id = ? ORDER BY id', serieId)).map((p) => p.resultado);
}

export function seriesAbiertas(db: SQLiteDatabase, usuarioId: number): Promise<Serie[]> {
  return db.getAllAsync<Serie>(`${SELECT_SERIE} WHERE s.usuario_id = ? AND s.estado = 'en_curso' AND s.modo <> 'torneo' AND EXISTS (SELECT 1 FROM partidas p WHERE p.serie_id = s.id) ORDER BY s.id DESC`, usuarioId);
}

/** Última serie terminada (para la revancha rápida del inicio). */
export function ultimaSerie(db: SQLiteDatabase, usuarioId: number): Promise<Serie | null> {
  return db.getFirstAsync<Serie>(`${SELECT_SERIE} WHERE s.usuario_id = ? AND s.estado = 'terminada' AND s.modo <> 'torneo' ORDER BY s.id DESC`, usuarioId);
}

export async function abandonarSerie(db: SQLiteDatabase, usuarioId: number, id: number): Promise<void> {
  await db.runAsync("UPDATE series SET estado = 'abandonada', terminado_en = ? WHERE id = ? AND usuario_id = ? AND estado = 'en_curso' AND modo <> 'torneo'", ahoraLocal(), id, usuarioId);
}

/** Revancha: misma configuración con los lados cambiados (quien era O ahora es X). */
export async function revancha(db: SQLiteDatabase, usuarioId: number, id: number): Promise<number> {
  const s = await obtenerSerie(db, usuarioId, id);
  if (!s) throw new Error('La serie ya no existe');
  if (s.modo === 'torneo') throw new Error('En un torneo no hay revancha: sigue la llave');
  return crearSerie(db, usuarioId, { modo: s.modo, mejorDe: s.mejor_de, x: s.jugador_o, o: s.jugador_x, dificultad: s.dificultad, temporizador: s.temporizador });
}

export type Registro = { jugadas: number[]; empieza: Ficha; resultado: Resultado; linea: readonly number[] | null; duracion: number };
export type Registrada = { partidaId: number; eloX: [number, number] | null; eloO: [number, number] | null; serieGanador: Resultado | null };

const marcador = (r: Resultado, f: Ficha): Marcador => (r === 'empate' ? 0.5 : r === f ? 1 : 0);

/** Guarda la partida, mueve el ELO, y si la serie terminó la cierra (y avanza la llave del torneo). */
export async function registrarPartida(db: SQLiteDatabase, usuarioId: number, serieId: number, p: Registro): Promise<Registrada> {
  let salida: Registrada | null = null;
  await db.withTransactionAsync(async () => {
    const s = await obtenerSerie(db, usuarioId, serieId);
    if (!s || s.estado !== 'en_curso') throw new Error('La serie ya terminó');
    let eloX: [number, number] | null = null;
    let eloO: [number, number] | null = null;
    if (s.elo_x != null && s.elo_o != null) {
      const n = actualizarPareja(s.elo_x, s.elo_o, marcador(p.resultado, 'X'));
      eloX = [s.elo_x, n.a];
      eloO = [s.elo_o, n.b];
    } else if (s.elo_x != null && s.dificultad) eloX = [s.elo_x, nuevoElo(s.elo_x, eloMaquina(s.dificultad), marcador(p.resultado, 'X'))];
    else if (s.elo_o != null && s.dificultad) eloO = [s.elo_o, nuevoElo(s.elo_o, eloMaquina(s.dificultad), marcador(p.resultado, 'O'))];
    if (eloX && s.jugador_x != null) await db.runAsync('UPDATE jugadores SET elo = ? WHERE id = ?', eloX[1], s.jugador_x);
    if (eloO && s.jugador_o != null) await db.runAsync('UPDATE jugadores SET elo = ? WHERE id = ?', eloO[1], s.jugador_o);
    const r = await db.runAsync(
      'INSERT INTO partidas (usuario_id, serie_id, modo, jugador_x, jugador_o, dificultad, empieza, jugadas, resultado, linea, duracion_seg, temporizador, elo_x_antes, elo_x_despues, elo_o_antes, elo_o_despues, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      usuarioId, serieId, s.modo, s.jugador_x, s.jugador_o, s.dificultad, p.empieza, p.jugadas.join(','), p.resultado, p.linea ? p.linea.join(',') : null, Math.round(p.duracion), s.temporizador,
      eloX?.[0] ?? null, eloX?.[1] ?? null, eloO?.[0] ?? null, eloO?.[1] ?? null, ahoraLocal(),
    );
    const estado = estadoSerie(await resultadosDeSerie(db, serieId), s.mejor_de, s.modo === 'torneo');
    if (estado.ganador) {
      await db.runAsync("UPDATE series SET estado = 'terminada', ganador = ?, terminado_en = ? WHERE id = ?", estado.ganador, ahoraLocal(), serieId);
      if (s.torneo_id != null && s.ronda != null && s.posicion != null && estado.ganador !== 'empate') {
        const ganadorId = estado.ganador === 'X' ? s.jugador_x : s.jugador_o;
        if (ganadorId != null) await cerrarCruce(db, s.torneo_id, s.ronda, s.posicion, ganadorId);
      }
    }
    salida = { partidaId: r.lastInsertRowId, eloX, eloO, serieGanador: estado.ganador };
  });
  return salida!;
}

export type PartidaConNombres = PartidaGuardada & { nombre_x: string | null; nombre_o: string | null; icono_x: string | null; icono_o: string | null; color_x: string | null; color_o: string | null; torneo: string | null };

const SELECT_PARTIDA = `SELECT p.*, jx.nombre AS nombre_x, jo.nombre AS nombre_o, jx.icono AS icono_x, jo.icono AS icono_o, jx.color AS color_x, jo.color AS color_o, t.nombre AS torneo
  FROM partidas p LEFT JOIN jugadores jx ON jx.id = p.jugador_x LEFT JOIN jugadores jo ON jo.id = p.jugador_o
  LEFT JOIN series s ON s.id = p.serie_id LEFT JOIN torneos t ON t.id = s.torneo_id`;

/** Partidas de la cuenta, de la más reciente a la más antigua (o al revés para los cálculos). */
export function listarPartidas(db: SQLiteDatabase, usuarioId: number, cronologico = false): Promise<PartidaConNombres[]> {
  return db.getAllAsync<PartidaConNombres>(`${SELECT_PARTIDA} WHERE p.usuario_id = ? ORDER BY p.creado_en ${cronologico ? 'ASC' : 'DESC'}, p.id ${cronologico ? 'ASC' : 'DESC'}`, usuarioId);
}

export function obtenerPartida(db: SQLiteDatabase, usuarioId: number, id: number): Promise<PartidaConNombres | null> {
  return db.getFirstAsync<PartidaConNombres>(`${SELECT_PARTIDA} WHERE p.id = ? AND p.usuario_id = ?`, id, usuarioId);
}

export async function borrarPartida(db: SQLiteDatabase, usuarioId: number, id: number): Promise<void> {
  await db.runAsync("DELETE FROM partidas WHERE id = ? AND usuario_id = ? AND modo <> 'torneo'", id, usuarioId);
}

/** Series al mejor de 3 o 5 ganadas por una persona (no por la máquina). */
export async function contarSeriesGanadas(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM series WHERE usuario_id = ? AND estado = 'terminada' AND mejor_de > 1 AND ((ganador = 'X' AND jugador_x IS NOT NULL) OR (ganador = 'O' AND jugador_o IS NOT NULL))", usuarioId))?.n ?? 0;
}
