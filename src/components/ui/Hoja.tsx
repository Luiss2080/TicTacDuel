import { useState, type ReactNode } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';

import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { usePaleta } from '../vista';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  className?: string;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
  /** Curva violeta decorativa en la esquina inferior derecha (como la ola verde de CrucePass). */
  curva?: boolean;
};

/** Tarjeta blanca de esquinas 24 con sombra suave (equivale a `Hoja` de CrucePass). */
export function Hoja({ children, style, className, relleno = espacios.l, curva }: Props) {
  const [medida, setMedida] = useState({ ancho: 0, alto: 0 });
  const pal = usePaleta();
  return (
    <View
      className={`bg-white dark:bg-noche-superficie rounded-tarjeta shadow-hoja ${className ?? ''}`}
      style={[{ padding: relleno }, style]}
      onLayout={curva ? (e) => setMedida({ ancho: Math.round(e.nativeEvent.layout.width), alto: Math.round(e.nativeEvent.layout.height) }) : undefined}
    >
      {curva && medida.ancho > 0 ? (
        <View className="absolute inset-0 rounded-tarjeta overflow-hidden" pointerEvents="none">
          <Image
            source={imagenes.curva}
            resizeMode="stretch"
            accessibilityIgnoresInvertColors
            style={{ position: 'absolute', right: 0, bottom: 0, opacity: pal.oscuro ? 0.22 : 1, width: medida.ancho, height: Math.round(Math.min(medida.alto * 0.5, medida.ancho * 0.4)) }}
          />
        </View>
      ) : null}
      {children}
    </View>
  );
}

