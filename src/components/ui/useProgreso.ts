import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducirMovimiento } from './movimiento';

/**
 * Valor de 0 a 1 que crece al montar (o cuando cambia `clave`): mueve contadores y gráficos.
 * Con «reducir movimiento» vale 1 desde el principio.
 */
export function useProgreso({ duracion = 900, demora = 0, clave }: { duracion?: number; demora?: number; clave?: unknown } = {}) {
  const reducir = useReducirMovimiento();
  const [valor, setValor] = useState(0);
  useEffect(() => {
    if (reducir) return;
    const anim = new Animated.Value(0);
    const id = anim.addListener(({ value }) => setValor(value));
    const a = Animated.timing(anim, { toValue: 1, duration: duracion, delay: demora, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start();
    return () => {
      a.stop();
      anim.removeListener(id);
    };
  }, [reducir, duracion, demora, clave]);
  return reducir ? 1 : valor;
}
