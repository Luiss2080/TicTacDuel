import { useSQLiteContext } from 'expo-sqlite';

import { listarJugadores, ranking } from '../../db/jugadores';
import { logrosGuardados } from '../../db/logros';
import { listarPartidas, seriesAbiertas, ultimaSerie } from '../../db/partidas';
import { listarTorneos } from '../../db/torneos';
import { balance, rachas } from '../../lib/juego/partida';
import { useCarga } from '../useCarga';

/** Datos del inicio: perfil titular con ELO y balance, top del ranking, pendientes y última partida. */
export function useInicio(usuarioId: number) {
  const db = useSQLiteContext();
  return useCarga(async () => {
    const [jugadores, tabla, partidas, abiertas, ultima, torneos, logros] = await Promise.all([
      listarJugadores(db, usuarioId),
      ranking(db, usuarioId),
      listarPartidas(db, usuarioId, true),
      seriesAbiertas(db, usuarioId),
      ultimaSerie(db, usuarioId),
      listarTorneos(db, usuarioId),
      logrosGuardados(db, usuarioId),
    ]);
    const titular = jugadores.find((j) => j.titular) ?? jugadores[0] ?? null;
    const posicion = titular ? tabla.findIndex((f) => f.id === titular.id) + 1 : 0;
    return {
      titular,
      posicion,
      perfiles: jugadores.length,
      balance: titular ? balance(partidas, titular.id) : null,
      racha: titular ? rachas(partidas, titular.id) : null,
      top: tabla.slice(0, 3),
      abiertas,
      ultima,
      torneoActivo: torneos.find((t) => t.estado === 'en_curso') ?? null,
      ultimaPartida: partidas[partidas.length - 1] ?? null,
      totalPartidas: partidas.length,
      logros: logros.length,
    };
  });
}

export type DatosInicio = NonNullable<ReturnType<typeof useInicio>['datos']>;
