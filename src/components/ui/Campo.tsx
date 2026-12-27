import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View, type TextInputProps } from 'react-native';

import { colores } from '../../theme';
import { Text, TextInput } from '../Texto';
import { usePaleta } from '../vista';

type Props = Omit<TextInputProps, 'style'> & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  error?: string | null | false;
  /** Muestra el ojo para ver u ocultar el texto (contraseñas). */
  secreto?: boolean;
  /** Texto de ayuda debajo, cuando no hay error. */
  ayuda?: string;
  /** Texto fijo a la derecha, por ejemplo «Bs». */
  sufijo?: string;
};

/** Campo en píldora con etiqueta, ícono en círculo y error visible (equivale a `Campo`). */
export function Campo({ etiqueta, icono, error, secreto, ayuda, sufijo, ...resto }: Props) {
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const p = usePaleta();
  const borde = error ? colores.peligro : enfocado ? colores.primario : p.linea;
  const varias = !!resto.multiline;

  return (
    <View className="gap-[6px]">
      <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <View
        className={`flex-row border-[1.5px] pl-[6px] pr-[14px] ${varias ? 'min-h-[110px] items-start rounded-boton py-[8px]' : 'h-[54px] items-center rounded-pildora'} ${enfocado ? 'bg-white dark:bg-noche-superficie' : 'bg-fondo-claro dark:bg-noche-fondo'}`}
        style={{ borderColor: borde }}
      >
        <View className="w-[40px] h-[40px] rounded-[20px] bg-crema dark:bg-noche-suave items-center justify-center">
          <Ionicons name={icono} size={18} color={p.marca} />
        </View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor={p.gris}
          secureTextEntry={secreto && !visible}
          autoCorrect={false}
          {...resto}
          autoCapitalize={secreto ? 'none' : resto.autoCapitalize}
          onFocus={(e) => {
            setEnfocado(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            resto.onBlur?.(e);
          }}
          className={`flex-1 text-[15px] text-tinta dark:text-noche-tinta ml-[10px] min-w-0 ${varias ? 'min-h-[90px] pt-[10px] pb-0' : 'py-0'}`}
          style={varias ? { textAlignVertical: 'top' } : null}
        />
        {sufijo ? <Text className="text-[14px] font-extra text-gris dark:text-noche-gris ml-[6px]">{sufijo}</Text> : null}
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            className="p-[4px]"
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={p.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View className="flex-row items-center gap-[4px] ml-[12px]" accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text className="text-peligro dark:text-[#F87171] text-[12.5px] font-negrita flex-1">{error}</Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris dark:text-noche-gris text-[12.5px] ml-[12px]">{ayuda}</Text>
      ) : null}
    </View>
  );
}
