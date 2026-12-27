import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';

import { colores } from '../../theme';
import { degradados, radios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../vista';

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
  /** `contorno`: botón secundario blanco con borde; `peligro`: rojo para acciones destructivas. */
  variante?: 'marca' | 'contorno' | 'peligro';
};

/** Botón en píldora: principal con el degradado de marca, o secundario con contorno. */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, style, className, variante = 'marca' }: Props) {
  const inactivo = deshabilitado || cargando;
  const contorno = variante === 'contorno';
  const pal = usePaleta();
  const tinta = contorno ? pal.marca : colores.blanco;
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      className={`h-[54px] rounded-pildora justify-center px-[18px] ${contorno ? 'bg-white dark:bg-noche-superficie border-[1.5px] border-claro dark:border-noche-borde' : ''} ${variante === 'peligro' ? 'bg-peligro' : ''} ${variante === 'marca' ? 'shadow-boton' : ''} ${inactivo ? 'opacity-[0.55]' : ''} ${className ?? ''}`}
      style={style}
    >
      {variante === 'marca' ? <FondoDegradado colores={degradados.boton} radio={radios.pildora} direccion="horizontal" /> : null}
      <View className="flex-row items-center justify-center gap-[8px]">
        {cargando ? (
          <ActivityIndicator color={tinta} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={20} color={tinta} /> : null}
            <Text className={`text-[16px] font-extra ${contorno ? 'text-marca dark:text-noche-marca' : 'text-white'}`} numberOfLines={1}>
              {texto}
            </Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}
