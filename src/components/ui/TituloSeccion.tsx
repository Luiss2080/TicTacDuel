import { Pressable, View } from 'react-native';

import { Text } from '../Texto';

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de color (equivale a `TituloSeccion`). */
export function TituloSeccion({ titulo, subtitulo, accion, onAccion }: Props) {
  return (
    <View className="flex-row items-center gap-[8px]">
      <View className="w-[4px] self-stretch min-h-[20px] rounded-[2px] bg-primario" />
      <View className="flex-1">
        <Text accessibilityRole="header" className="text-[18px] font-extra text-tinta dark:text-noche-tinta">
          {titulo}
        </Text>
        {subtitulo ? <Text className="text-[13px] text-gris dark:text-noche-gris">{subtitulo}</Text> : null}
      </View>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" accessibilityLabel={accion} onPress={onAccion} hitSlop={10} className="min-h-[32px] justify-center">
          <Text className="text-[14px] font-extra text-marca dark:text-noche-marca">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
