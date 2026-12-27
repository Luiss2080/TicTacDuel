import type { SQLiteDatabase } from 'expo-sqlite';

import { sembrarDemo } from './demo';
import { migrarBaseDeDatos } from './index';
import { MODO_DEMO } from '../modoDemo';

/** Prepara la base al abrir la app: migra y, en modo demostración, crea las cuentas y la actividad de demostración. */
export async function prepararBase(db: SQLiteDatabase): Promise<void> {
  await migrarBaseDeDatos(db);
  if (MODO_DEMO) await sembrarDemo(db);
}
