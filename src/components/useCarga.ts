import { useFocusEffect } from 'expo-router';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/**
 * Carga datos al entrar a la pantalla (y al volver a ella), con estados de carga, error y refresco.
 * `datos` es undefined mientras carga por primera vez.
 */
export function useCarga<T>(cargar: () => Promise<T>) {
  const [datos, setDatos] = useState<T | undefined>(undefined);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const ref = useRef(cargar);
  useLayoutEffect(() => {
    ref.current = cargar;
  });

  const recargar = useCallback(async () => {
    setError(false);
    try {
      setDatos(await ref.current());
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void recargar();
    }, [recargar]),
  );

  const refrescar = useCallback(async () => {
    setRefrescando(true);
    await recargar();
    setRefrescando(false);
  }, [recargar]);

  return { datos, error, recargar, refrescar, refrescando };
}

export const volver = (router: { canGoBack: () => boolean; back: () => void; replace: (r: '/') => void }) => () => (router.canGoBack() ? router.back() : router.replace('/'));
