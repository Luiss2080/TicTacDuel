import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

type Props = {
  colores: readonly [string, string, ...string[]];
  radio?: number;
  /** Dirección: diagonal (por defecto), horizontal o vertical. */
  direccion?: 'diagonal' | 'horizontal' | 'vertical';
};

/**
 * Relleno con degradado que ocupa todo su contenedor (va detrás del contenido).
 * Usa expo-linear-gradient (CSS en web): no hay ids de SVG que choquen entre pantallas,
 * y las esquinas las recorta la vista con borderRadius.
 */
export function FondoDegradado({ colores, radio = 0, direccion = 'diagonal' }: Props) {
  const fin = direccion === 'horizontal' ? { x: 1, y: 0.5 } : direccion === 'vertical' ? { x: 0.5, y: 1 } : { x: 1, y: 1 };
  const inicio = direccion === 'horizontal' ? { x: 0, y: 0.5 } : direccion === 'vertical' ? { x: 0.5, y: 0 } : { x: 0, y: 0 };
  return (
    <View className="absolute inset-0 overflow-hidden" style={{ borderRadius: radio }} pointerEvents="none">
      <LinearGradient colors={colores} start={inicio} end={fin} style={StyleSheet.absoluteFill} />
    </View>
  );
}
