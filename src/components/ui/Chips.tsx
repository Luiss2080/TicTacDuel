import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../vista';

export type OpcionChip<T> = { valor: T; texto: string; icono?: keyof typeof Ionicons.glyphMap; contador?: number };

type Props<T> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  /** Texto para lectores de pantalla, por ejemplo «Filtrar por estado». */
  etiqueta?: string;
};

/** Fila de chips en píldora que pasa a la línea siguiente si no caben (filtros, opciones). */
export function Chips<T extends string | number>({ opciones, valor, onCambiar, etiqueta }: Props<T>) {
  const pal = usePaleta();
  return (
    <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={String(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            className={`min-h-[40px] px-[14px] rounded-pildora border-[1.5px] flex-row items-center gap-[6px] ${activo ? 'bg-marca border-marca' : 'bg-white dark:bg-noche-superficie border-linea dark:border-noche-linea'}`}
          >
            {o.icono ? <Ionicons name={o.icono} size={16} color={activo ? colores.blanco : pal.marca} /> : null}
            <Text className={`text-[14px] font-negrita ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{o.texto}</Text>
            {o.contador != null ? (
              <View className={`min-w-[22px] h-[22px] rounded-[11px] px-[6px] items-center justify-center ${activo ? 'bg-white' : 'bg-crema dark:bg-noche-suave'}`}>
                <Text className="text-[12px] font-extra text-marca dark:text-noche-marca" style={activo && { color: colores.secundario }}>{o.contador}</Text>
              </View>
            ) : null}
          </Pulsa>
        );
      })}
    </View>
  );
}
