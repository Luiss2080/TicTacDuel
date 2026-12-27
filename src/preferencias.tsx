import { useSQLiteContext } from 'expo-sqlite';
import { colorScheme } from 'nativewind';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useSesion } from './auth';
import { VistaContexto } from './components/vista';
import { guardarPrefs, leerPrefs } from './db/extras';
import { ESCALAS, PREFERENCIAS_INICIALES, temaEfectivo, type Preferencias } from './lib/preferencias';

type Api = { prefs: Preferencias; cambiar: (cambios: Partial<Preferencias>) => Promise<void> };

const Contexto = createContext<Api>({ prefs: PREFERENCIAS_INICIALES, cambiar: async () => undefined });

export const usePreferencias = () => useContext(Contexto);

/** Carga las preferencias de la cuenta abierta, las guarda al cambiar y aplica letra, movimiento y tema. */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const id = usuario?.id ?? null;
  const [guardadas, setGuardadas] = useState<{ id: number | null; prefs: Preferencias }>({ id: null, prefs: PREFERENCIAS_INICIALES });

  useEffect(() => {
    if (id == null) return;
    let activo = true;
    leerPrefs(db, id)
      .then((p) => activo && setGuardadas({ id, prefs: p }))
      .catch(console.error);
    return () => {
      activo = false;
    };
  }, [db, id]);

  // Sin sesión (o hasta cargar las de la cuenta) valen las iniciales.
  const prefs = guardadas.id === id ? guardadas.prefs : PREFERENCIAS_INICIALES;

  const cambiar = useCallback(
    async (cambios: Partial<Preferencias>) => {
      if (id == null) return;
      setGuardadas((g) => ({ id, prefs: { ...(g.id === id ? g.prefs : PREFERENCIAS_INICIALES), ...cambios } }));
      await guardarPrefs(db, id, cambios);
    },
    [db, id],
  );

  // «Sistema» se resuelve aquí (y no con colorScheme.set('system')): en web, con darkMode 'class',
  // NativeWind solo pinta oscuro si la clase dark está puesta.
  const sistema = useColorScheme();
  const oscuro = temaEfectivo(prefs.tema, sistema) === 'oscuro';
  useEffect(() => {
    try {
      colorScheme.set(oscuro ? 'dark' : 'light');
    } catch (e) {
      console.error(e);
    }
  }, [oscuro]);

  const api = useMemo(() => ({ prefs, cambiar }), [prefs, cambiar]);
  const vista = useMemo(() => ({ escala: ESCALAS[prefs.texto], reducirMovimiento: prefs.movimiento === 'reducido', oscuro }), [prefs.texto, prefs.movimiento, oscuro]);

  return (
    <Contexto.Provider value={api}>
      <VistaContexto.Provider value={vista}>{children}</VistaContexto.Provider>
    </Contexto.Provider>
  );
}
