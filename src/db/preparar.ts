import type { SQLiteDatabase } from 'expo-sqlite';

import { sembrarDemo } from './demo';
import { migrarBaseDeDatos } from './index';

/** Prepara la base al abrir la app: migra y, en desarrollo, crea las cuentas y la actividad de demostración. */
export async function prepararBase(db: SQLiteDatabase): Promise<void> {
  await migrarBaseDeDatos(db);
  if (__DEV__) await sembrarDemo(db);
}
