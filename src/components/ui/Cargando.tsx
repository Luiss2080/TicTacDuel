import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type DimensionValue } from 'react-native';

import { Hoja } from './Hoja';
import { useReducirMovimiento } from './movimiento';

/** Bloque gris con un brillo que lo cruza de izquierda a derecha (esqueleto de carga). */
export function Esqueleto({ ancho = '100%', alto = 13, radio = 7 }: { ancho?: DimensionValue; alto?: number; radio?: number }) {
  const reducir = useReducirMovimiento();
  const brillo = useState(() => new Animated.Value(0))[0];
  const [medida, setMedida] = useState(0);
  useEffect(() => {
    if (reducir || !medida) return;
    const a = Animated.loop(Animated.timing(brillo, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' }));
    a.start();
    return () => a.stop();
  }, [brillo, reducir, medida]);
  return (
    <View className="bg-fondo-claro dark:bg-noche-fondo overflow-hidden" style={{ width: ancho, height: alto, borderRadius: radio }} onLayout={(e) => setMedida(e.nativeEvent.layout.width)}>
      {medida && !reducir ? (
        <Animated.View className="absolute inset-0" style={{ width: medida * 0.6, transform: [{ translateX: brillo.interpolate({ inputRange: [0, 1], outputRange: [-medida * 0.6, medida] }) }] }}>
          <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Esqueleto de una lista mientras carga (sin bloquear el botón volver). */
export function Cargando({ filas = 4 }: { filas?: number }) {
  return (
    <Hoja>
      <View className="gap-[16px]" accessibilityLabel="Cargando" accessibilityRole="progressbar">
        {Array.from({ length: filas }, (_, i) => (
          <View key={i} className="flex-row items-center gap-[12px]">
            <Esqueleto ancho={44} alto={44} radio={14} />
            <View className="flex-1 gap-[8px]">
              <Esqueleto ancho="62%" />
              <Esqueleto ancho="36%" alto={10} />
            </View>
          </View>
        ))}
      </View>
    </Hoja>
  );
}
