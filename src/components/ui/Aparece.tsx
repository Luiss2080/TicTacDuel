import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Platform, type StyleProp, type ViewStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';

type Props = {
  children: ReactNode;
  /** Posición en una lista: cada elemento espera 60 ms más que el anterior. */
  indice?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

/** Entra con fundido y un desplazamiento de 16 px hacia arriba; respeta «reducir movimiento». */
export function Aparece({ children, indice = 0, style, className }: Props) {
  const reducir = useReducirMovimiento();
  const progreso = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reducir) {
      progreso.setValue(1);
      return;
    }
    const animacion = Animated.timing(progreso, {
      toValue: 1,
      duration: 380,
      delay: Math.min(indice, 8) * 60,
      useNativeDriver: Platform.OS !== 'web',
    });
    animacion.start();
    return () => animacion.stop();
  }, [indice, progreso, reducir]);

  return (
    <Animated.View
      className={className}
      style={[
        style,
        {
          opacity: progreso,
          transform: [{ translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
