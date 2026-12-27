import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Animated, Image, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../src/components/Texto';
import { BotonDegradado, Pulsa, useReducirMovimiento } from '../src/components/ui';
import { marcarBienvenida } from '../src/db/extras';
import { colores, NOMBRE } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const PASOS = [
  { titulo: 'Duelos cara a cara', texto: 'Dos personas, un teléfono: elige los perfiles, juega al mejor de 3 o de 5 con temporizador y pide la revancha cuando quieras.' },
  { titulo: 'Ranking y torneos', texto: 'Cada partida mueve los puntos ELO. Arma torneos de 4 u 8 con llave eliminatoria y corona al campeón del grupo.' },
  { titulo: 'Logros y temas', texto: 'Ponte a prueba contra la máquina, desde Fácil hasta Imposible, y desbloquea fichas y tableros nuevos con tus logros.' },
];

/** Bienvenida guiada de 3 pasos: la primera vez que se abre la app (o desde Ayuda). */
export default function Bienvenida() {
  const db = useSQLiteContext();
  const { repetir } = useLocalSearchParams<{ repetir?: string }>();
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const ancho = Math.min(width, 560);
  const lista = useRef<ScrollViewInstance>(null);
  const x = useState(() => new Animated.Value(0))[0];
  const [pagina, setPagina] = useState(0);
  const ultima = pagina === PASOS.length - 1;

  async function terminar() {
    await marcarBienvenida(db).catch(console.error);
    if (repetir && router.canGoBack()) router.back();
    else router.replace('/login');
  }

  function ir(n: number) {
    lista.current?.scrollTo({ x: n * ancho, animated: !reducir });
    setPagina(n);
  }

  return (
    <View className="flex-1 bg-crema dark:bg-noche-suave items-center justify-between" style={{ paddingTop: top + espacios.m, paddingBottom: bottom + espacios.l }}>
      <View className="flex-row items-center justify-between px-[20px] min-h-[44px]" style={{ width: ancho }}>
        <Text className="text-[20px] font-extra text-marca dark:text-noche-marca">{NOMBRE}</Text>
        {!ultima ? (
          <Pulsa onPress={terminar} accessibilityLabel="Saltar la bienvenida" className="px-[14px] py-[8px] rounded-pildora bg-white dark:bg-noche-superficie">
            <Text className="text-[14.5px] font-extra text-marca dark:text-noche-marca">Saltar</Text>
          </Pulsa>
        ) : null}
      </View>

      <Animated.ScrollView
        ref={lista}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        className="grow-0" style={{ width: ancho }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setPagina(Math.round(e.nativeEvent.contentOffset.x / ancho))}
      >
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * ancho, i * ancho, (i + 1) * ancho];
          return (
            <View key={p.titulo} className="items-center px-[16px] gap-[12px]" style={{ width: ancho }} accessibilityLabel={`Paso ${i + 1} de ${PASOS.length}: ${p.titulo}. ${p.texto}`}>
              <Animated.View
                style={{
                  opacity: reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.2, 1, 0.2], extrapolate: 'clamp' }),
                  transform: reducir ? [] : [{ scale: x.interpolate({ inputRange: rango, outputRange: [0.82, 1, 0.82], extrapolate: 'clamp' }) }, { translateY: x.interpolate({ inputRange: rango, outputRange: [24, 0, 24], extrapolate: 'clamp' }) }],
                }}
              >
                <Image source={imagenes.ilustraciones.onboarding[i]} style={{ width: ancho - 32, height: (ancho - 32) * 0.625 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              </Animated.View>
              <Text className="text-[26px] font-extra text-tinta dark:text-noche-tinta text-center mt-[16px] px-[16px]">{p.titulo}</Text>
              <Text className="text-[16px] text-gris dark:text-noche-gris text-center leading-[23px] px-[20px]">{p.texto}</Text>
            </View>
          );
        })}
      </Animated.ScrollView>

      <View className="px-[20px] gap-[20px]" style={{ width: ancho }}>
        <View className="flex-row justify-center gap-[8px]" accessibilityLabel={`Paso ${pagina + 1} de ${PASOS.length}`}>
          {PASOS.map((p, i) => (
            <Animated.View
              key={p.titulo}
              className="h-[8px] rounded-[4px]" style={{
                  width: x.interpolate({ inputRange: [(i - 1) * ancho, i * ancho, (i + 1) * ancho], outputRange: [8, 26, 8], extrapolate: 'clamp' }),
                  backgroundColor: x.interpolate({ inputRange: [(i - 1) * ancho, i * ancho, (i + 1) * ancho], outputRange: [colores.claro, colores.secundario, colores.claro], extrapolate: 'clamp' }),
                }}
            />
          ))}
        </View>
        <BotonDegradado texto={ultima ? 'Empezar' : 'Siguiente'} icono={ultima ? 'rocket' : 'arrow-forward'} onPress={() => (ultima ? void terminar() : ir(pagina + 1))} />
      </View>
    </View>
  );
}
