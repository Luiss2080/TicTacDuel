import { Children, type ReactNode } from 'react';
import { useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import { espacios } from '../../ui/tokens';

/** Desde este ancho la app se arma como tablet: contenido centrado y grillas. */
export const ANCHO_TABLET = 768;
/** Ancho máximo del contenido en tablet y web. */
export const ANCHO_MAXIMO = 920;

/** Tamaño de pantalla actual: si es tablet y cuántas columnas usar en grillas (1, 2 o 3). */
export function usePantalla() {
  const { width, height } = useWindowDimensions();
  const tablet = width >= ANCHO_TABLET;
  return { ancho: width, alto: height, tablet, columnas: width >= 1180 ? 3 : tablet ? 2 : 1 };
}

type Props = {
  children: ReactNode;
  /** Máximo de columnas (por defecto 2; 3 en pantallas muy anchas si se pide). */
  maximo?: 1 | 2 | 3;
  gap?: number;
  style?: StyleProp<ViewStyle>;
};

/** Grilla: una columna en el celular y 2–3 en tablet. Cada hijo ocupa una celda. */
export function Rejilla({ children, maximo = 2, gap = espacios.m, style }: Props) {
  const { columnas } = usePantalla();
  const n = Math.min(columnas, maximo);
  const items = Children.toArray(children).filter(Boolean);
  if (n === 1) return <View style={[{ gap }, style]}>{items}</View>;
  const filas: ReactNode[][] = [];
  items.forEach((it, i) => (i % n === 0 ? filas.push([it]) : filas[filas.length - 1].push(it)));
  return (
    <View style={[{ gap }, style]}>
      {filas.map((fila, fi) => (
        <View key={fi} className="flex-row items-stretch" style={{ gap }}>
          {fila.map((it, ci) => (
            <View key={ci} className="flex-1 min-w-[0px]">
              {it}
            </View>
          ))}
          {Array.from({ length: n - fila.length }, (_, k) => (
            <View key={`v${k}`} className="flex-1 min-w-[0px]" />
          ))}
        </View>
      ))}
    </View>
  );
}

/**
 * Campos de un formulario en dos columnas en tablet (nombre y celular, contraseña y repetir);
 * en el celular quedan uno debajo del otro con el espacio de su contenedor.
 */
export function FilaCampos({ children }: { children: ReactNode }) {
  const { tablet } = usePantalla();
  const items = Children.toArray(children).filter(Boolean);
  if (!tablet) return <>{items}</>;
  return (
    <View className="flex-row items-start gap-[16px]">
      {items.map((it, i) => (
        <View key={i} className="flex-1 min-w-0">
          {it}
        </View>
      ))}
    </View>
  );
}
