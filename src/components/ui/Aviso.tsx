import { Ionicons } from '@expo/vector-icons';
import { Image, View, type ImageSourcePropType } from 'react-native';

import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca } from './IconoMarca';

type Props = {
  titulo: string;
  mensaje?: string;
  /** Ilustración del estado vacío; si falta se usa el ícono. */
  imagen?: ImageSourcePropType;
  icono?: keyof typeof Ionicons.glyphMap;
  /** Texto del botón; si falta, no se muestra. */
  accion?: string;
  onAccion?: () => void;
  iconoAccion?: keyof typeof Ionicons.glyphMap;
};

/** Estado vacío o de error dentro de una hoja: ilustración, mensaje y una acción (equivale a `Aviso`). */
export function Aviso({ titulo, mensaje, imagen, icono = 'information-circle-outline', accion, onAccion, iconoAccion }: Props) {
  return (
    <Hoja className="items-stretch" relleno={espacios.xl}>
      <View className="items-center" accessible accessibilityLabel={mensaje ? `${titulo}. ${mensaje}` : titulo}>
        {imagen ? <Image source={imagen} style={{ width: 170, height: 170 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <IconoMarca icono={icono} tamano={60} />}
        <Text className="mt-[8px] text-[18px] font-extra text-tinta dark:text-noche-tinta text-center">{titulo}</Text>
        {mensaje ? <Text className="mt-[4px] text-[14.5px] text-gris dark:text-noche-gris text-center leading-[20px]">{mensaje}</Text> : null}
      </View>
      {accion && onAccion ? <BotonDegradado texto={accion} icono={iconoAccion} onPress={onAccion} className="mt-[16px]" /> : null}
    </Hoja>
  );
}
