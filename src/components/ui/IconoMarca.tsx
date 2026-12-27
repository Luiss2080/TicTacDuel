import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { degradados, radios } from '../../ui/tokens';
import { FondoDegradado } from './FondoDegradado';
import { usePaleta } from '../vista';

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  /** Lado del cuadrado; por defecto 48. */
  tamano?: number;
  /** `oscuro` usa el violeta noche; `suave` un fondo lila con ícono violeta. */
  variante?: 'marca' | 'oscuro' | 'suave';
};

/** Ícono blanco dentro de un cuadrado redondeado con degradado (equivale a `IconoVerde`). */
export function IconoMarca({ icono, tamano = 48, variante = 'marca' }: Props) {
  const radio = Math.round((radios.icono * tamano) / 48);
  const p = usePaleta();
  return (
    <View
      className="items-center justify-center" style={{ width: tamano, height: tamano, borderRadius: radio, backgroundColor: variante === 'suave' ? p.suave : undefined }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {variante === 'suave' ? null : <FondoDegradado colores={variante === 'oscuro' ? degradados.oscuro : degradados.icono} radio={radio} />}
      <Ionicons name={icono} size={Math.round(tamano * 0.5)} color={variante === 'suave' ? p.marca : colores.blanco} />
    </View>
  );
}
