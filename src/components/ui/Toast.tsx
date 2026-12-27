import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { useReducirMovimiento } from './movimiento';

export type DatosToast = { id: number; texto: string; icono?: keyof typeof Ionicons.glyphMap; accion?: string; onAccion?: () => void };

/** Aviso breve que sube desde abajo y se va solo a los 4 s; puede llevar «Deshacer». */
export function Toast({ datos, onCerrar }: { datos: DatosToast | null; onCerrar: () => void }) {
  const reducir = useReducirMovimiento();
  const { bottom } = useSafeAreaInsets();
  const anim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!datos) return;
    anim.setValue(0);
    const nativo = Platform.OS !== 'web';
    if (reducir) anim.setValue(1);
    else Animated.spring(anim, { toValue: 1, useNativeDriver: nativo, speed: 14, bounciness: 8 }).start();
    const t = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: reducir ? 0 : 220, useNativeDriver: nativo }).start(() => onCerrar());
    }, 4000);
    return () => clearTimeout(t);
  }, [datos, anim, reducir, onCerrar]);

  if (!datos) return null;
  return (
    <View pointerEvents="box-none" className="absolute left-[16px] right-[16px] items-center z-[50]" style={{ bottom: bottom + 112 }}>
      <Animated.View
        accessibilityLiveRegion="polite"
        className="shadow-[0_6px_14px_rgba(0,0,0,0.25)] flex-row items-center gap-[12px] max-w-[520px] w-full bg-oscuro rounded-boton py-[14px] px-[16px]" style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }}
      >
        <Ionicons name={datos.icono ?? 'checkmark-circle'} size={22} color={colores.claro} />
        <Text className="flex-1 text-white text-[14.5px] font-negrita" numberOfLines={2}>
          {datos.texto}
        </Text>
        {datos.accion && datos.onAccion ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={datos.accion}
            onPress={() => {
              datos.onAccion?.();
              onCerrar();
            }}
            hitSlop={8}
            className="px-[10px] py-[6px] rounded-pildora bg-[rgba(254,205,211,0.16)]"
          >
            <Text className="text-claro text-[14px] font-extra">{datos.accion}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}
