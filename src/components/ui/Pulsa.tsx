import { useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Clases de Tailwind; las de ubicación (flex, ancho, márgenes, posición) van afuera, como con `style`. */
  className?: string;
};

/** Prefijos de Tailwind equivalentes a las claves de UBICACION. */
const CLASES_UBICACION = /^-?(flex-1|flex-\[|grow|shrink|basis-|self-|w-|min-w-|max-w-|m[trblxy]?-|absolute|relative|top-|bottom-|left-|right-|z-)/;

function separarClases(className?: string) {
  const fuera: string[] = [];
  const dentro: string[] = [];
  for (const c of (className ?? '').split(/\s+/).filter(Boolean)) (CLASES_UBICACION.test(c) ? fuera : dentro).push(c);
  // Igual que con style: si el botón se estira, el contenido también.
  if (fuera.some((c) => /^(flex-1|flex-\[|grow|w-)/.test(c))) dentro.push('grow');
  return { fuera: fuera.join(' '), dentro: dentro.join(' ') };
}

/** Claves de ubicación que van en el Pressable para que el botón ocupe su lugar en la fila. */
const UBICACION = [
  'flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'width', 'minWidth', 'maxWidth',
  'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginHorizontal', 'marginVertical',
  'position', 'top', 'bottom', 'left', 'right', 'zIndex',
] as const;

function separar(style: StyleProp<ViewStyle>) {
  const plano = { ...(StyleSheet.flatten(style) || {}) } as Record<string, unknown>;
  const fuera: Record<string, unknown> = {};
  for (const clave of UBICACION) {
    if (clave in plano) {
      fuera[clave] = plano[clave];
      delete plano[clave];
    }
  }
  // Si el botón se estira (flex o ancho), el contenido lo acompaña, pero sin aplicar `flex`
  // a la vista interna (en web eso la colapsaba a alto cero).
  if ('flex' in fuera || 'width' in fuera || 'flexGrow' in fuera) plano.flexGrow = 1;
  return { fuera: fuera as ViewStyle, dentro: plano as ViewStyle };
}

/** Botón que se achica un 4 % al presionarlo; respeta «reducir movimiento». */
export function Pulsa({ children, style, className, onPressIn, onPressOut, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const escala = useState(() => new Animated.Value(1))[0];
  const animar = (valor: number) =>
    Animated.spring(escala, { toValue: valor, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();

  const { fuera, dentro } = separar(style);
  const clases = separarClases(className);
  return (
    <Pressable
      accessibilityRole="button"
      style={fuera}
      className={clases.fuera || undefined}
      {...resto}
      onPressIn={(e) => {
        if (!reducir) animar(0.96);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducir) animar(1);
        onPressOut?.(e);
      }}
    >
      <Animated.View className={clases.dentro || undefined} style={[dentro, { transform: [{ scale: escala }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
