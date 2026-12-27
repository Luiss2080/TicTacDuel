import { useEffect, useId, useState } from 'react';
import { Animated, Platform } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

import type { EstiloFichas } from '../../lib/juego/temas';
import type { Ficha as TipoFicha } from '../../lib/juego/tablero';
import { useReducirMovimiento } from '../ui/movimiento';

type Props = { ficha: TipoFicha; estilo: EstiloFichas; color: string; tamano: number; animar?: boolean; tenue?: boolean };

/** Dibujo de la ficha en una caja de 100x100 según el tema elegido. */
function Dibujo({ ficha, estilo, color, id }: { ficha: TipoFicha; estilo: EstiloFichas; color: string; id: string }) {
  const grueso = estilo === 'redondeada' ? 16 : estilo === 'neon' ? 9 : 12;
  if (estilo === 'geometrica') {
    return ficha === 'X' ? (
      <Polygon points="50,12 88,50 50,88 12,50" fill="none" stroke={color} strokeWidth={11} strokeLinejoin="round" />
    ) : (
      <Polygon points="50,14 88,82 12,82" fill="none" stroke={color} strokeWidth={11} strokeLinejoin="round" />
    );
  }
  if (estilo === 'estrellas') {
    return ficha === 'X' ? (
      <Path d="M50 10 L61 38 L91 39 L67 58 L76 88 L50 70 L24 88 L33 58 L9 39 L39 38 Z" fill={color} />
    ) : (
      <Path d="M66 14 A38 38 0 1 0 86 70 A30 30 0 1 1 66 14 Z" fill={color} />
    );
  }
  const brillo = estilo === 'neon' ? (
    <Defs>
      <RadialGradient id={id} cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor={color} stopOpacity={0.35} />
        <Stop offset="100%" stopColor={color} stopOpacity={0} />
      </RadialGradient>
    </Defs>
  ) : null;
  const halo = estilo === 'neon' ? <Circle cx={50} cy={50} r={48} fill={`url(#${id})`} /> : null;
  return ficha === 'X' ? (
    <>
      {brillo}
      {halo}
      <Line x1={22} y1={22} x2={78} y2={78} stroke={color} strokeWidth={grueso} strokeLinecap="round" />
      <Line x1={78} y1={22} x2={22} y2={78} stroke={color} strokeWidth={grueso} strokeLinecap="round" />
    </>
  ) : (
    <>
      {brillo}
      {halo}
      <Circle cx={50} cy={50} r={estilo === 'redondeada' ? 28 : 30} fill="none" stroke={color} strokeWidth={grueso} />
      {estilo === 'redondeada' ? <Circle cx={50} cy={50} r={9} fill={color} /> : null}
    </>
  );
}

/** Ficha X u O; al aparecer entra con un salto (salvo «reducir movimiento»). */
export function Ficha({ ficha, estilo, color, tamano, animar = true, tenue = false }: Props) {
  const reducir = useReducirMovimiento();
  const id = useId().replace(/:/g, '');
  const escala = useState(() => new Animated.Value(animar && !reducir ? 0 : 1))[0];
  useEffect(() => {
    if (!animar || reducir) return;
    Animated.spring(escala, { toValue: 1, friction: 5, tension: 160, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [animar, escala, reducir]);
  return (
    <Animated.View style={{ width: tamano, height: tamano, opacity: tenue ? 0.35 : 1, transform: [{ scale: escala }] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={tamano} height={tamano} viewBox="0 0 100 100">
        <Dibujo ficha={ficha} estilo={estilo} color={color} id={`f${id}`} />
      </Svg>
    </Animated.View>
  );
}
