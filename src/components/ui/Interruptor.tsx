import { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';

import { colores } from '../../theme';
import { useReducirMovimiento } from './movimiento';
import { usePaleta } from '../vista';

/** Interruptor con la perilla que se desliza con resorte (preferencias). */
export function Interruptor({ valor, onCambiar, etiqueta }: { valor: boolean; onCambiar: (v: boolean) => void; etiqueta: string }) {
  const reducir = useReducirMovimiento();
  const p = usePaleta();
  const x = useState(() => new Animated.Value(valor ? 1 : 0))[0];
  useEffect(() => {
    if (reducir) x.setValue(valor ? 1 : 0);
    else Animated.spring(x, { toValue: valor ? 1 : 0, useNativeDriver: false, speed: 18, bounciness: 8 }).start();
  }, [valor, x, reducir]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={etiqueta} accessibilityState={{ checked: valor }} onPress={() => onCambiar(!valor)} hitSlop={8}>
      <Animated.View className="w-[50px] h-[30px] rounded-[15px] p-[3px]" style={{ backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [p.linea, colores.secundario] }) }}>
        <Animated.View className="shadow-[0_1px_3px_rgba(0,0,0,0.2)] w-[24px] h-[24px] rounded-[12px] bg-white" style={{ transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />
      </Animated.View>
    </Pressable>
  );
}
