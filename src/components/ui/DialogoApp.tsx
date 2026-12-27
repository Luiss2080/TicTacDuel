import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, View } from 'react-native';

import { colores } from '../../theme';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca } from './IconoMarca';

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  textoAceptar?: string;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
  /** Acción destructiva: botón rojo e ícono de alerta. */
  peligro?: boolean;
};

/** Diálogo centrado con el estilo de la app, en lugar de Alert.alert (equivale a `DialogoApp`). */
export function DialogoApp({ visible, titulo, mensaje, icono = 'information-circle-outline', textoAceptar = 'Aceptar', onAceptar, textoCancelar, onCancelar, peligro }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View className="flex-1 bg-[rgba(15,23,42,0.55)] justify-center p-[24px]">
        <Hoja className="rounded-tarjeta max-w-[440px] w-full self-center" relleno={espacios.xxl} curva>
          {peligro ? (
            <View className="w-[56px] h-[56px] rounded-campo bg-[#FEE2E2] dark:bg-[rgba(220,38,38,0.18)] items-center justify-center">
              <Ionicons name={icono} size={28} color={colores.peligro} />
            </View>
          ) : (
            <IconoMarca icono={icono} tamano={56} />
          )}
          <Text accessibilityRole="header" className="mt-[16px] text-[21px] font-extra text-tinta dark:text-noche-tinta">
            {titulo}
          </Text>
          {mensaje ? <Text className="mt-[8px] text-[15px] text-gris dark:text-noche-gris leading-[21px]">{mensaje}</Text> : null}
          <View className="flex-row items-center justify-end gap-[12px] mt-[20px]">
            {textoCancelar && onCancelar ? (
              <Pressable accessibilityRole="button" onPress={onCancelar} className="px-[12px] py-[12px]">
                <Text className="text-marca dark:text-noche-marca font-extra text-[15px]">{textoCancelar}</Text>
              </Pressable>
            ) : null}
            <BotonDegradado texto={textoAceptar} onPress={onAceptar} variante={peligro ? 'peligro' : 'marca'} className="min-w-[140px]" />
          </View>
        </Hoja>
      </View>
    </Modal>
  );
}
