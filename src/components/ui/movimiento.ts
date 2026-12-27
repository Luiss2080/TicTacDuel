import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useVista } from '../vista';

/** Devuelve true si el usuario pidió reducir el movimiento en el sistema o en Preferencias de la app. */
export function useReducirMovimiento() {
  const { reducirMovimiento } = useVista();
  const [reducir, setReducir] = useState(false);
  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => activo && setReducir(valor))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducir);
    return () => {
      activo = false;
      sub.remove();
    };
  }, []);
  return reducir || reducirMovimiento;
}
