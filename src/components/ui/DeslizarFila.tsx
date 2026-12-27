import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';

export type AccionDeslizar = { texto: string; icono: keyof typeof Ionicons.glyphMap; color: string; onPress: () => void };

const ANCHO = 84;

/**
 * Fila que se desliza a la izquierda para mostrar acciones (marcar leído, archivar). Las mismas acciones
 * también están en el menú de la fila, para quien no pueda deslizar.
 */
/** Gestos de la fila: guardan en su cierre si quedó abierta (fuera del render de React). */
function crearGestos(x: Animated.Value, total: number, setMostrar: (v: boolean) => void) {
  let abierto = false;
  const mover = (destino: number) => {
    abierto = destino !== 0;
    Animated.spring(x, { toValue: destino, useNativeDriver: false, speed: 20, bounciness: 4 }).start(() => {
      if (destino === 0) setMostrar(false);
    });
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderGrant: () => setMostrar(true),
    onPanResponderMove: (_, g) => x.setValue(Math.max(-total - 20, Math.min(0, (abierto ? -total : 0) + g.dx))),
    onPanResponderRelease: (_, g) => mover((abierto ? -total : 0) + g.dx < -total / 2 ? -total : 0),
    onPanResponderTerminate: () => mover(abierto ? -total : 0),
  });
  return { pan, mover };
}

export function DeslizarFila({ children, acciones }: { children: ReactNode; acciones: AccionDeslizar[] }) {
  const x = useState(() => new Animated.Value(0))[0];
  const [mostrar, setMostrar] = useState(false);
  const total = ANCHO * acciones.length;
  const [{ pan, mover }] = useState(() => crearGestos(x, total, setMostrar));

  return (
    <View className="rounded-tarjeta overflow-hidden">
      {mostrar ? (
        <View className="absolute right-0 top-0 bottom-0 flex-row" style={{ width: total }}>
          {acciones.map((a) => (
            <Pressable
              key={a.texto}
              accessibilityRole="button"
              accessibilityLabel={a.texto}
              onPress={() => {
                mover(0);
                a.onPress();
              }}
              className="items-center justify-center gap-[4px]" style={{ width: ANCHO, backgroundColor: a.color }}
            >
              <Ionicons name={a.icono} size={22} color={colores.blanco} />
              <Text className="text-white text-[12px] font-extra">{a.texto}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}
