/** Logros de la cuenta: se recalculan con las partidas y los nuevos se guardan con fecha y aviso. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';
import { LOGROS, logrosNuevos, type ResumenLogros } from '../lib/juego/logros';
import { resumenParaLogros } from '../lib/juego/partida';
import { listarJugadores } from './jugadores';
import { contarSeriesGanadas, listarPartidas } from './partidas';
import { contarTorneosTerminados } from './torneos';

export type LogroGuardado = { clave: string; desbloqueado_en: string };

export function logrosGuardados(db: SQLiteDatabase, usuarioId: number): Promise<LogroGuardado[]> {
  return db.getAllAsync<LogroGuardado>('SELECT clave, desbloqueado_en FROM logros WHERE usuario_id = ? ORDER BY desbloqueado_en', usuarioId);
}

export async function resumenDeCuenta(db: SQLiteDatabase, usuarioId: number): Promise<ResumenLogros> {
  const [partidas, seriesGanadas, torneosTerminados, perfiles] = await Promise.all([
    listarPartidas(db, usuarioId, true),
    contarSeriesGanadas(db, usuarioId),
    contarTorneosTerminados(db, usuarioId),
    listarJugadores(db, usuarioId, true),
  ]);
  return resumenParaLogros(partidas, { seriesGanadas, torneosTerminados, perfiles });
}

/** Guarda los logros recién cumplidos (con su aviso) y devuelve sus claves. */
export async function sincronizarLogros(db: SQLiteDatabase, usuarioId: number): Promise<string[]> {
  const resumen = await resumenDeCuenta(db, usuarioId);
  const nuevos = logrosNuevos(resumen, (await logrosGuardados(db, usuarioId)).map((l) => l.clave));
  const f = ahoraLocal();
  for (const clave of nuevos) {
    const l = LOGROS.find((x) => x.clave === clave)!;
    await db.runAsync('INSERT OR IGNORE INTO logros (usuario_id, clave, desbloqueado_en) VALUES (?, ?, ?)', usuarioId, clave, f);
    await db.runAsync(
      'INSERT OR IGNORE INTO avisos (usuario_id, clave, tipo, titulo, mensaje, ruta, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
      usuarioId, `logro-${clave}`, 'logro', `Logro desbloqueado: ${l.titulo}`, `${l.detalle}. Revisa si ganaste un tema nuevo.`, '/logros', f,
    );
  }
  return nuevos;
}
