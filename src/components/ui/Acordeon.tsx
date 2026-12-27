import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, View } from 'react-native';

import { Text } from '../Texto';
import { IconoMarca } from './IconoMarca';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../vista';

type Props = {
  titulo: string;
  icono: keyof typeof Ionicons.glyphMap;
  abierto: boolean;
  onAlternar: () => void;
  children: ReactNode;
  variante?: 'marca' | 'oscuro';
};

/** Tarjeta que se despliega con la flecha girando y el contenido entrando con fundido (preguntas frecuentes). */
export function Acordeon({ titulo, icono, abierto, onAlternar, children, variante = 'marca' }: Props) {
  const reducir = useReducirMovimiento();
  const pal = usePaleta();
  const giro = useState(() => new Animated.Value(abierto ? 1 : 0))[0];
  useEffect(() => {
    if (reducir) {
      giro.setValue(abierto ? 1 : 0);
      return;
    }
    Animated.timing(giro, { toValue: abierto ? 1 : 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [abierto, giro, reducir]);

  return (
    <View className={`bg-white dark:bg-noche-superficie rounded-tarjeta shadow-hoja ${abierto ? 'border-[1.5px] border-claro dark:border-noche-borde' : ''}`}>
      <Pulsa onPress={onAlternar} accessibilityLabel={titulo} accessibilityState={{ expanded: abierto }} className="flex-row items-center gap-[12px] p-[12px] min-h-[68px]">
        <IconoMarca icono={icono} tamano={44} variante={variante} />
        <Text className="flex-1 text-[15.5px] font-extra text-tinta dark:text-noche-tinta">{titulo}</Text>
        <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
          <Ionicons name="chevron-down" size={22} color={pal.gris} />
        </Animated.View>
      </Pulsa>
      {abierto ? (
        <Animated.View className="px-[16px] pb-[16px] -mt-[4px]" style={{ opacity: giro, transform: [{ translateY: giro.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }] }}>{children}</Animated.View>
      ) : null}
    </View>
  );
}
