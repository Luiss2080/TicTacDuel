import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { Jugador } from '../../db/jugadores';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { AvatarJugador } from './AvatarJugador';

type Props = { etiqueta: string; jugadores: Jugador[]; valor: number | null; onCambiar: (id: number) => void; ocupado?: number | null; error?: string };

/** Elegir un perfil: chips con avatar en filas que se envuelven; el que juega del otro lado queda apagado. */
export function SelectorJugador({ etiqueta, jugadores, valor, onCambiar, ocupado, error }: Props) {
  return (
    <View className="gap-[8px]">
      <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">{etiqueta}</Text>
      <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
        {jugadores.map((j) => {
          const elegido = j.id === valor;
          const apagado = j.id === ocupado;
          return (
            <Pulsa
              key={j.id}
              onPress={() => !apagado && onCambiar(j.id)}
              accessibilityRole="radio"
              accessibilityLabel={`${j.nombre}, ${j.elo} puntos${apagado ? ', ya juega del otro lado' : ''}`}
              accessibilityState={{ selected: elegido, disabled: apagado }}
              className={`flex-row items-center gap-[8px] pl-[5px] pr-[12px] py-[5px] rounded-pildora border-[2px] min-h-[46px] ${elegido ? 'bg-crema dark:bg-noche-suave' : 'bg-white dark:bg-noche-superficie border-linea dark:border-noche-linea'} ${apagado ? 'opacity-40' : ''}`}
              style={elegido ? { borderColor: j.color } : undefined}
            >
              <AvatarJugador icono={j.icono} color={j.color} tamano={32} />
              <View>
                <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
                  {j.nombre}
                </Text>
                <Text className="text-[11.5px] text-gris dark:text-noche-gris">{j.elo} ELO</Text>
              </View>
              {elegido ? <Ionicons name="checkmark-circle" size={18} color={j.color} /> : null}
            </Pulsa>
          );
        })}
        <Pulsa onPress={() => router.push('/jugadores')} accessibilityLabel="Crear un perfil nuevo" className="flex-row items-center gap-[6px] px-[14px] rounded-pildora border-[2px] border-dashed border-primario min-h-[46px]">
          <Ionicons name="person-add" size={18} color={colores.secundario} />
          <Text className="text-[14px] font-extra text-marca dark:text-noche-marca">Nuevo perfil</Text>
        </Pulsa>
      </View>
      {error ? <Text className="text-[13px] font-negrita text-peligro dark:text-[#F87171]">{error}</Text> : null}
    </View>
  );
}
