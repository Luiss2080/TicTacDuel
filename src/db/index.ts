import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES } from './schema';

export const DB_NAME = 'tictacduel.db';

/** Errores que indican que esa parte de la migración ya estaba aplicada (corrida doble en web). */
const YA_APLICADA = /already exists|duplicate column/i;

/** Parte una migración en sentencias sueltas (ninguna migración usa «;» dentro de textos). */
export const sentencias = (sql: string) =>
  sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

/** Ejecuta una migración; si choca con algo ya creado, la repite sentencia por sentencia saltando lo existente. */
async function aplicar(db: SQLiteDatabase, sql: string): Promise<void> {
  try {
    await db.execAsync(sql);
  } catch (e) {
    if (!(e instanceof Error) || !YA_APLICADA.test(e.message)) throw e;
    for (const s of sentencias(sql)) {
      try {
        await db.execAsync(s);
      } catch (err) {
        if (!(err instanceof Error) || !YA_APLICADA.test(err.message)) throw err;
      }
    }
  }
}

async function migrar(db: SQLiteDatabase): Promise<void> {
  // WAL puede no estar disponible con el almacenamiento del navegador; el error se ignora.
  await db.execAsync('PRAGMA journal_mode = WAL;').catch(() => undefined);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  for (;;) {
    const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const actual = fila?.user_version ?? 0;
    if (actual >= MIGRACIONES.length) return;
    await db.withTransactionAsync(async () => {
      // Se vuelve a leer dentro de la transacción: otra pestaña o un montaje doble pudo adelantarse.
      const dentro = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
      if (dentro !== actual) return;
      await aplicar(db, MIGRACIONES[actual]);
      await db.execAsync(`PRAGMA user_version = ${actual + 1}`);
    });
  }
}

/** Una sola migración a la vez por base: en web el proveedor puede montarse dos veces. */
const enCurso = new WeakMap<SQLiteDatabase, Promise<void>>();

/** Crea o actualiza la base local según el número de versión guardado en el archivo. */
export function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  const previa = enCurso.get(db);
  if (previa) return previa;
  const p = migrar(db).finally(() => enCurso.delete(db));
  enCurso.set(db, p);
  return p;
}
