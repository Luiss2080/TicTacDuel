import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../auth';
import { calcularAvisos, sincronizarAvisos } from '../db/extras';
import { sincronizarLogros } from '../db/logros';
import { sinLeer } from '../lib/avisos';
import { usePreferencias } from '../preferencias';
import { useCarga } from './useCarga';

/**
 * Revisa los logros, recalcula y guarda los avisos de la cuenta al entrar a la pantalla; devuelve la
 * lista y cuántos faltan leer. Con los avisos apagados en Preferencias no agrega avisos de pendientes.
 */
export function useAvisos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const carga = useCarga(async () => {
    if (!usuario) return [];
    await sincronizarLogros(db, usuario.id);
    const nuevos = prefs.notificaciones ? await calcularAvisos(db, usuario.id) : [];
    return sincronizarAvisos(db, usuario.id, nuevos);
  });
  return { ...carga, sinLeer: carga.datos ? sinLeer(carga.datos) : 0 };
}
