/** Torneos locales: llave eliminatoria guardada cruce por cruce. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';
import type { MejorDe } from '../lib/juego/serie';
import { campeon, generarLlave, registrarGanador, type Cruce, type Tamano } from '../lib/juego/torneo';

export type Torneo = { id: number; nombre: string; tamano: Tamano; mejor_de: MejorDe; siembra: 'azar' | 'elo'; temporizador: number; estado: 'en_curso' | 'terminado'; campeon_id: number | null; campeon: string | null; creado_en: string; terminado_en: string | null; jugados: number; total: number };

export type FilaCruce = { id: number; ronda: number; posicion: number; jugador_a: number | null; jugador_b: number | null; ganador_id: number | null; serie_id: number | null; nombre_a: string | null; nombre_b: string | null; icono_a: string | null; icono_b: string | null; color_a: string | null; color_b: string | null; elo_a: number | null; elo_b: number | null };

const SELECT_TORNEO = `SELECT t.*, c.nombre AS campeon,
  (SELECT COUNT(*) FROM cruces x WHERE x.torneo_id = t.id AND x.ganador_id IS NOT NULL) AS jugados,
  (SELECT COUNT(*) FROM cruces x WHERE x.torneo_id = t.id) AS total
  FROM torneos t LEFT JOIN jugadores c ON c.id = t.campeon_id`;

export function validarTorneo(d: { nombre: string; jugadores: number[] }): Partial<Record<'nombre' | 'jugadores', string>> {
  const e: Partial<Record<'nombre' | 'jugadores', string>> = {};
  const n = d.nombre.trim();
  if (!n) e.nombre = 'Ponle un nombre al torneo';
  else if (n.length > 40) e.nombre = 'Usa como máximo 40 caracteres';
  if (d.jugadores.length !== 4 && d.jugadores.length !== 8) e.jugadores = `Elige 4 u 8 jugadores (llevas ${d.jugadores.length})`;
  return e;
}

export async function crearTorneo(db: SQLiteDatabase, usuarioId: number, d: { nombre: string; jugadores: number[]; mejorDe: MejorDe; siembra: 'azar' | 'elo'; temporizador: number }, azar: () => number = Math.random): Promise<number> {
  const error = Object.values(validarTorneo(d))[0];
  if (error) throw new Error(error);
  const marcas = d.jugadores.map(() => '?').join(', ');
  const perfiles = await db.getAllAsync<{ id: number; elo: number }>(`SELECT id, elo FROM jugadores WHERE usuario_id = ? AND archivado = 0 AND id IN (${marcas})`, usuarioId, ...d.jugadores);
  const llave = generarLlave(perfiles, d.siembra === 'elo', azar);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync('INSERT INTO torneos (usuario_id, nombre, tamano, mejor_de, siembra, temporizador, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)', usuarioId, d.nombre.trim(), perfiles.length, d.mejorDe, d.siembra, d.temporizador, ahoraLocal());
    id = r.lastInsertRowId;
    for (const c of llave) await db.runAsync('INSERT INTO cruces (torneo_id, ronda, posicion, jugador_a, jugador_b) VALUES (?, ?, ?, ?, ?)', id, c.ronda, c.posicion, c.a, c.b);
  });
  return id;
}

export function listarTorneos(db: SQLiteDatabase, usuarioId: number): Promise<Torneo[]> {
  return db.getAllAsync<Torneo>(`${SELECT_TORNEO} WHERE t.usuario_id = ? ORDER BY t.estado = 'terminado', t.id DESC`, usuarioId);
}

export function obtenerTorneo(db: SQLiteDatabase, usuarioId: number, id: number): Promise<Torneo | null> {
  return db.getFirstAsync<Torneo>(`${SELECT_TORNEO} WHERE t.id = ? AND t.usuario_id = ?`, id, usuarioId);
}

export function crucesDe(db: SQLiteDatabase, torneoId: number): Promise<FilaCruce[]> {
  return db.getAllAsync<FilaCruce>(
    `SELECT x.*, a.nombre AS nombre_a, b.nombre AS nombre_b, a.icono AS icono_a, b.icono AS icono_b, a.color AS color_a, b.color AS color_b, a.elo AS elo_a, b.elo AS elo_b
     FROM cruces x LEFT JOIN jugadores a ON a.id = x.jugador_a LEFT JOIN jugadores b ON b.id = x.jugador_b
     WHERE x.torneo_id = ? ORDER BY x.ronda, x.posicion`,
    torneoId,
  );
}

const aCruce = (f: FilaCruce): Cruce => ({ ronda: f.ronda, posicion: f.posicion, a: f.jugador_a, b: f.jugador_b, ganador: f.ganador_id });

/**
 * Serie del cruce: si ya tiene una en curso la devuelve; si no, la crea. El jugador A juega con X.
 */
export async function serieDelCruce(db: SQLiteDatabase, usuarioId: number, torneoId: number, ronda: number, posicion: number): Promise<number> {
  const t = await obtenerTorneo(db, usuarioId, torneoId);
  if (!t || t.estado !== 'en_curso') throw new Error('El torneo ya terminó');
  const c = await db.getFirstAsync<FilaCruce>('SELECT * FROM cruces WHERE torneo_id = ? AND ronda = ? AND posicion = ?', torneoId, ronda, posicion);
  if (!c || c.jugador_a == null || c.jugador_b == null) throw new Error('Este cruce todavía no tiene a sus dos jugadores');
  if (c.ganador_id != null) throw new Error('Este cruce ya se jugó');
  if (c.serie_id != null) {
    const abierta = await db.getFirstAsync<{ id: number }>("SELECT id FROM series WHERE id = ? AND estado = 'en_curso'", c.serie_id);
    if (abierta) return abierta.id;
  }
  const r = await db.runAsync(
    "INSERT INTO series (usuario_id, modo, mejor_de, jugador_x, jugador_o, temporizador, torneo_id, ronda, posicion, creado_en) VALUES (?, 'torneo', ?, ?, ?, ?, ?, ?, ?, ?)",
    usuarioId, t.mejor_de, c.jugador_a, c.jugador_b, t.temporizador, torneoId, ronda, posicion, ahoraLocal(),
  );
  await db.runAsync('UPDATE cruces SET serie_id = ? WHERE id = ?', r.lastInsertRowId, c.id);
  return r.lastInsertRowId;
}

/** Registra el ganador del cruce (dentro de la transacción de la partida) y corona al campeón si era la final. */
export async function cerrarCruce(db: SQLiteDatabase, torneoId: number, ronda: number, posicion: number, ganadorId: number): Promise<void> {
  const filas = await crucesDe(db, torneoId);
  const nuevos = registrarGanador(filas.map(aCruce), ronda, posicion, ganadorId);
  for (const c of nuevos) {
    const antes = filas.find((f) => f.ronda === c.ronda && f.posicion === c.posicion)!;
    if (antes.jugador_a !== c.a || antes.jugador_b !== c.b || antes.ganador_id !== c.ganador) {
      await db.runAsync('UPDATE cruces SET jugador_a = ?, jugador_b = ?, ganador_id = ? WHERE id = ?', c.a, c.b, c.ganador, antes.id);
    }
  }
  const ganador = campeon(nuevos);
  if (ganador != null) await db.runAsync("UPDATE torneos SET estado = 'terminado', campeon_id = ?, terminado_en = ? WHERE id = ?", ganador, ahoraLocal(), torneoId);
}

export async function borrarTorneo(db: SQLiteDatabase, usuarioId: number, id: number): Promise<void> {
  await db.runAsync('DELETE FROM torneos WHERE id = ? AND usuario_id = ?', id, usuarioId);
}

export async function contarTorneosTerminados(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM torneos WHERE usuario_id = ? AND estado = 'terminado'", usuarioId))?.n ?? 0;
}
