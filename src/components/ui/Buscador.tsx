import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { TextInput } from '../Texto';
import { usePaleta } from '../vista';

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = 'Buscar' }: Props) {
  const p = usePaleta();
  return (
    <View className="flex-row items-center bg-white dark:bg-noche-superficie rounded-pildora px-[16px] h-[50px] shadow-hoja">
      <Ionicons name="search" size={20} color={p.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={p.gris}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        className="flex-1 ml-[8px] text-[15px] text-tinta dark:text-noche-tinta py-0 min-w-[0px]"
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar('')} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={p.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}
