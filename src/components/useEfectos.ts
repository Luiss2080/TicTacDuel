import { useCallback } from 'react';

import { sonar, vibrar, type Sonido, type Vibracion } from '../lib/efectos';
import { usePreferencias } from '../preferencias';

/** Sonido y vibración según las preferencias de la cuenta. */
export function useEfectos() {
  const { prefs } = usePreferencias();
  const { sonido, vibracion } = prefs;
  return useCallback(
    (s: Sonido | null, v: Vibracion | null = null) => {
      if (sonido && s) sonar(s);
      if (vibracion && v) vibrar(v);
    },
    [sonido, vibracion],
  );
}
