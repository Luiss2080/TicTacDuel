import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Respaldo de una cuenta en un archivo JSON: perfiles, torneos, series, partidas, llaves y logros. Al
 * restaurar se reemplazan los datos de la cuenta por los del archivo; los ids se renumeran para no
 * chocar con otras cuentas del mismo teléfono. La contraseña y las preferencias no viajan.
 */
export const FORMATO = 'tictacduel-respaldo';
export const VERSION_RESPALDO = 1;

type FilaJson = Record<string, string | number | null>;

const TABLAS = ['jugadores', 'torneos', 'series', 'partidas', 'cruces', 'logros'] as const;
type Tabla = (typeof TABLAS)[number];

export type Respaldo = { formato: typeof FORMATO; version: number; creado: string; cuenta: string; tablas: Record<Tabla, FilaJson[]> };

export const MENSAJE_ARCHIVO_INVALIDO = 'El archivo no es un respaldo de TicTacDuel';

export async function crearRespaldo(db: SQLiteDatabase, usuarioId: number, nombre: string, ahora = new Date()): Promise<Respaldo> {
  const q = (sql: string) => db.getAllAsync<FilaJson>(sql, usuarioId);
  const tablas: Respaldo['tablas'] = {
    jugadores: await q('SELECT * FROM jugadores WHERE usuario_id = ? ORDER BY id'),
    torneos: await q('SELECT * FROM torneos WHERE usuario_id = ? ORDER BY id'),
    series: await q('SELECT * FROM series WHERE usuario_id = ? ORDER BY id'),
    partidas: await q('SELECT * FROM partidas WHERE usuario_id = ? ORDER BY id'),
    cruces: await q('SELECT * FROM cruces WHERE torneo_id IN (SELECT id FROM torneos WHERE usuario_id = ?) ORDER BY id'),
    logros: await q('SELECT clave, desbloqueado_en FROM logros WHERE usuario_id = ?'),
  };
  return { formato: FORMATO, version: VERSION_RESPALDO, creado: ahora.toISOString(), cuenta: nombre, tablas };
}

const esFila = (f: unknown): f is FilaJson => !!f && typeof f === 'object' && !Array.isArray(f);

/** Lee y valida el texto de un respaldo; lanza un error con mensaje claro si no sirve. */
export function leerRespaldo(texto: string): Respaldo {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  const r = datos as Partial<Respaldo>;
  if (!r || typeof r !== 'object' || r.formato !== FORMATO || typeof r.tablas !== 'object' || !r.tablas) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) throw new Error('El respaldo es de una versión más nueva de la app. Actualiza TicTacDuel');
  for (const t of TABLAS) {
    const filas = (r.tablas as Record<string, unknown>)[t] ?? [];
    if (!Array.isArray(filas) || filas.some((f) => !esFila(f) || (t !== 'logros' && typeof f.id !== 'number'))) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  return r as Respaldo;
}

export type ResumenRespaldo = { perfiles: number; partidas: number; torneos: number; logros: number };

export function resumenRespaldo(r: Respaldo): ResumenRespaldo {
  const t = r.tablas;
  return { perfiles: t.jugadores.length, partidas: t.partidas.length, torneos: t.torneos.length, logros: t.logros.length };
}

const NOMBRE_COLUMNA = /^[a-z_][a-z0-9_]*$/;

/** Columnas que apuntan a otra tabla del respaldo: se traducen al id nuevo. */
const REFERENCIAS: Partial<Record<Tabla, Record<string, Tabla>>> = {
  torneos: { campeon_id: 'jugadores' },
  series: { jugador_x: 'jugadores', jugador_o: 'jugadores', torneo_id: 'torneos' },
  partidas: { serie_id: 'series', jugador_x: 'jugadores', jugador_o: 'jugadores' },
  cruces: { torneo_id: 'torneos', jugador_a: 'jugadores', jugador_b: 'jugadores', ganador_id: 'jugadores', serie_id: 'series' },
};

function valoresDe(fila: FilaJson, columnas: Set<string>) {
  const valores: Record<string, string | number | null> = {};
  for (const [c, v] of Object.entries(fila)) {
    if (c === 'id' || !NOMBRE_COLUMNA.test(c) || !columnas.has(c)) continue;
    valores[c] = v === undefined || (typeof v === 'object' && v !== null) ? null : v;
  }
  return valores;
}

/** Reemplaza los datos de la cuenta por los del respaldo, en una sola transacción. */
export async function restaurarRespaldo(db: SQLiteDatabase, usuarioId: number, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const t of ['partidas', 'series', 'torneos', 'logros', 'jugadores']) await db.runAsync(`DELETE FROM ${t} WHERE usuario_id = ?`, usuarioId);
    const nuevos = {} as Record<Tabla, Map<number, number>>;
    for (const t of TABLAS) {
      nuevos[t] = new Map();
      const columnas = new Set((await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name));
      for (const fila of r.tablas[t] ?? []) {
        const valores = valoresDe(fila, columnas);
        for (const [col, destino] of Object.entries(REFERENCIAS[t] ?? {})) {
          if (valores[col] == null) continue;
          const nuevo = nuevos[destino].get(Number(valores[col]));
          if (nuevo == null) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
          valores[col] = nuevo;
        }
        if (t !== 'cruces') valores.usuario_id = usuarioId;
        const claves = Object.keys(valores);
        const res = await db.runAsync(`INSERT OR IGNORE INTO ${t} (${claves.join(', ')}) VALUES (${claves.map(() => '?').join(', ')})`, ...claves.map((c) => valores[c]));
        if (t !== 'logros') nuevos[t].set(Number(fila.id), res.lastInsertRowId);
      }
    }
    // Siempre debe quedar el perfil titular de la cuenta.
    const titular = await db.getFirstAsync('SELECT id FROM jugadores WHERE usuario_id = ? AND titular = 1', usuarioId);
    if (!titular) {
      const u = await db.getFirstAsync<{ nombre: string }>('SELECT nombre FROM usuarios WHERE id = ?', usuarioId);
      await db.runAsync("INSERT INTO jugadores (usuario_id, nombre, titular, creado_en) VALUES (?, ?, 1, datetime('now', 'localtime'))", usuarioId, u?.nombre ?? 'Yo');
    }
  });
}
