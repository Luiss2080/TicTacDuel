/** Preferencias, bienvenida y avisos de cada cuenta. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { avisosPendientes, type AvisoNuevo } from '../lib/avisos';
import { ahoraLocal } from '../lib/format';
import { nombreRonda, type Tamano } from '../lib/juego/torneo';
import { aFilas, leerPreferencias, type Preferencias } from '../lib/preferencias';
import { seriesAbiertas } from './partidas';
import { crucesDe, listarTorneos } from './torneos';

// ---------- Preferencias ----------

export async function leerPrefs(db: SQLiteDatabase, usuarioId: number): Promise<Preferencias> {
  return leerPreferencias(await db.getAllAsync<{ clave: string; valor: string }>('SELECT clave, valor FROM preferencias WHERE usuario_id = ?', usuarioId));
}

export async function guardarPrefs(db: SQLiteDatabase, usuarioId: number, cambios: Partial<Preferencias>): Promise<void> {
  for (const f of aFilas(cambios)) {
    await db.runAsync('INSERT INTO preferencias (usuario_id, clave, valor) VALUES (?, ?, ?) ON CONFLICT(usuario_id, clave) DO UPDATE SET valor = excluded.valor', usuarioId, f.clave, f.valor);
  }
}

// ---------- Bienvenida guiada (una vez por teléfono) ----------

export async function bienvenidaVista(db: SQLiteDatabase): Promise<boolean> {
  return !!(await db.getFirstAsync("SELECT valor FROM sesion WHERE clave = 'bienvenida'"));
}

export async function marcarBienvenida(db: SQLiteDatabase): Promise<void> {
  await db.runAsync("INSERT INTO sesion (clave, valor) VALUES ('bienvenida', '1') ON CONFLICT(clave) DO UPDATE SET valor = '1'");
}

// ---------- Avisos ----------

export type FilaAviso = { id: number; clave: string; tipo: string; titulo: string; mensaje: string; ruta: string | null; creado_en: string; leido_en: string | null };

/** Avisos calculados: series sin terminar y torneos con cruces por jugar. */
export async function calcularAvisos(db: SQLiteDatabase, usuarioId: number): Promise<AvisoNuevo[]> {
  const series = (await seriesAbiertas(db, usuarioId)).map((s) => ({ id: s.id, x: s.nombre_x ?? 'La máquina', o: s.nombre_o ?? 'La máquina', mejorDe: s.mejor_de }));
  const torneos = [];
  for (const t of (await listarTorneos(db, usuarioId)).filter((x) => x.estado === 'en_curso')) {
    const pendiente = (await crucesDe(db, t.id)).find((c) => c.ganador_id == null && c.jugador_a != null && c.jugador_b != null);
    torneos.push({ id: t.id, nombre: t.nombre, ronda: pendiente ? nombreRonda(pendiente.ronda, t.tamano as Tamano) : 'En juego', jugados: t.jugados, total: t.total });
  }
  return avisosPendientes({ series, torneos });
}

/** Guarda los avisos nuevos (los ya conocidos se ignoran) y devuelve la lista sin archivar. */
export async function sincronizarAvisos(db: SQLiteDatabase, usuarioId: number, nuevos: AvisoNuevo[]): Promise<FilaAviso[]> {
  const f = ahoraLocal();
  for (const a of nuevos) {
    await db.runAsync('INSERT OR IGNORE INTO avisos (usuario_id, clave, tipo, titulo, mensaje, ruta, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)', usuarioId, a.clave, a.tipo, a.titulo, a.mensaje, a.ruta, f);
  }
  return listarAvisos(db, usuarioId);
}

export function listarAvisos(db: SQLiteDatabase, usuarioId: number): Promise<FilaAviso[]> {
  return db.getAllAsync<FilaAviso>('SELECT id, clave, tipo, titulo, mensaje, ruta, creado_en, leido_en FROM avisos WHERE usuario_id = ? AND archivado = 0 ORDER BY creado_en DESC, id DESC', usuarioId);
}

export async function contarSinLeer(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM avisos WHERE usuario_id = ? AND archivado = 0 AND leido_en IS NULL', usuarioId))?.n ?? 0;
}

export async function marcarAviso(db: SQLiteDatabase, usuarioId: number, id: number, leido: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido_en = ? WHERE id = ? AND usuario_id = ?', leido ? ahoraLocal() : null, id, usuarioId);
}

export async function marcarTodosLeidos(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.runAsync('UPDATE avisos SET leido_en = ? WHERE usuario_id = ? AND leido_en IS NULL AND archivado = 0', ahoraLocal(), usuarioId)).changes;
}

export async function archivarAviso(db: SQLiteDatabase, usuarioId: number, id: number, archivado: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET archivado = ?, leido_en = COALESCE(leido_en, ?) WHERE id = ? AND usuario_id = ?', archivado ? 1 : 0, ahoraLocal(), id, usuarioId);
}
