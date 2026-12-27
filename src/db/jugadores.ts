/** Perfiles de jugador de una cuenta: nombre, ícono, color y ELO. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';

export type Jugador = { id: number; usuario_id: number; nombre: string; icono: string; color: string; elo: number; titular: number; archivado: number; creado_en: string };

export const NOMBRE_MAX = 24;

export function validarJugador(nombre: string, usados: string[]): string | null {
  const n = nombre.trim();
  if (!n) return 'Escribe un nombre';
  if (n.length > NOMBRE_MAX) return `Usa como máximo ${NOMBRE_MAX} caracteres`;
  if (usados.some((u) => u.trim().toLowerCase() === n.toLowerCase())) return 'Ya hay un perfil con ese nombre';
  return null;
}

/** Perfiles activos: el titular primero y luego por nombre. */
export function listarJugadores(db: SQLiteDatabase, usuarioId: number, conArchivados = false): Promise<Jugador[]> {
  return db.getAllAsync<Jugador>(`SELECT * FROM jugadores WHERE usuario_id = ? ${conArchivados ? '' : 'AND archivado = 0'} ORDER BY titular DESC, nombre COLLATE NOCASE`, usuarioId);
}

export function obtenerJugador(db: SQLiteDatabase, usuarioId: number, id: number): Promise<Jugador | null> {
  return db.getFirstAsync<Jugador>('SELECT * FROM jugadores WHERE id = ? AND usuario_id = ?', id, usuarioId);
}

export async function crearJugador(db: SQLiteDatabase, usuarioId: number, d: { nombre: string; icono: string; color: string }): Promise<number> {
  const usados = (await listarJugadores(db, usuarioId, true)).map((j) => j.nombre);
  const error = validarJugador(d.nombre, usados);
  if (error) throw new Error(error);
  const r = await db.runAsync('INSERT INTO jugadores (usuario_id, nombre, icono, color, creado_en) VALUES (?, ?, ?, ?, ?)', usuarioId, d.nombre.trim(), d.icono, d.color, ahoraLocal());
  return r.lastInsertRowId;
}

export async function editarJugador(db: SQLiteDatabase, usuarioId: number, id: number, d: { nombre: string; icono: string; color: string }): Promise<void> {
  const usados = (await listarJugadores(db, usuarioId, true)).filter((j) => j.id !== id).map((j) => j.nombre);
  const error = validarJugador(d.nombre, usados);
  if (error) throw new Error(error);
  await db.runAsync('UPDATE jugadores SET nombre = ?, icono = ?, color = ? WHERE id = ? AND usuario_id = ?', d.nombre.trim(), d.icono, d.color, id, usuarioId);
}

/** Archiva (deja de aparecer en listas y ranking) sin borrar su historial. El titular no se archiva. */
export async function archivarJugador(db: SQLiteDatabase, usuarioId: number, id: number, archivado: boolean): Promise<void> {
  await db.runAsync('UPDATE jugadores SET archivado = ? WHERE id = ? AND usuario_id = ? AND titular = 0', archivado ? 1 : 0, id, usuarioId);
}

/** Ranking por ELO con partidas jugadas y victorias. */
export type FilaRanking = Jugador & { partidas: number; victorias: number; empates: number };

export function ranking(db: SQLiteDatabase, usuarioId: number): Promise<FilaRanking[]> {
  return db.getAllAsync<FilaRanking>(
    `SELECT j.*,
       (SELECT COUNT(*) FROM partidas p WHERE p.jugador_x = j.id OR p.jugador_o = j.id) AS partidas,
       (SELECT COUNT(*) FROM partidas p WHERE (p.jugador_x = j.id AND p.resultado = 'X') OR (p.jugador_o = j.id AND p.resultado = 'O')) AS victorias,
       (SELECT COUNT(*) FROM partidas p WHERE (p.jugador_x = j.id OR p.jugador_o = j.id) AND p.resultado = 'empate') AS empates
     FROM jugadores j WHERE j.usuario_id = ? AND j.archivado = 0 ORDER BY j.elo DESC, victorias DESC, j.nombre COLLATE NOCASE`,
    usuarioId,
  );
}

/** Torneos ganados por cada perfil (para medallas). */
export async function torneosGanados(db: SQLiteDatabase, usuarioId: number): Promise<Map<number, number>> {
  const filas = await db.getAllAsync<{ id: number; n: number }>("SELECT campeon_id AS id, COUNT(*) AS n FROM torneos WHERE usuario_id = ? AND estado = 'terminado' AND campeon_id IS NOT NULL GROUP BY campeon_id", usuarioId);
  return new Map(filas.map((f) => [f.id, f.n]));
}
