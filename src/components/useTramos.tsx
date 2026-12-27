import { useCallback, useMemo, useState } from 'react';

import { filasVisibles, quedan as calcularQuedan } from '../lib/tramos';
import { BotonDegradado } from './ui';

/**
 * Muestra una lista larga por tramos de 30. `clave` (búsqueda, filtro, orden) vuelve al primer tramo.
 * Se combina con `alFinal` de Pantalla para cargar el siguiente tramo al llegar abajo.
 */
export function useTramos<T>(lista: T[], clave?: unknown) {
  // Los tramos se guardan junto a la clave: si la clave cambió, se vuelve a 1 sin un efecto extra.
  const [estado, setEstado] = useState({ clave, tramos: 1 });
  const tramos = estado.clave === clave ? estado.tramos : 1;
  const visibles = useMemo(() => lista.slice(0, filasVisibles(lista.length, tramos)), [lista, tramos]);
  const quedan = calcularQuedan(lista.length, tramos);
  const verMas = useCallback(() => setEstado((e) => ({ clave, tramos: (e.clave === clave ? e.tramos : 1) + 1 })), [clave]);
  return { visibles, quedan, verMas: quedan > 0 ? verMas : undefined };
}

/** Botón «Ver más» al pie de la lista (por si el teléfono no avisa que llegó al final). */
export function VerMas({ quedan, onPress }: { quedan: number; onPress?: () => void }) {
  if (quedan <= 0 || !onPress) return null;
  return <BotonDegradado texto={`Ver ${Math.min(quedan, 30)} más (quedan ${quedan})`} icono="chevron-down" variante="contorno" onPress={onPress} />;
}
