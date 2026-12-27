import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';

type Icono = keyof typeof Ionicons.glyphMap;

/** Íconos y colores para los perfiles de jugador. */
export const ICONOS_JUGADOR: Icono[] = ['person', 'trophy', 'rocket', 'flower', 'football', 'musical-notes', 'paw', 'diamond', 'planet', 'happy', 'flash', 'star', 'heart', 'leaf', 'game-controller', 'basketball'];
export const COLORES_JUGADOR = ['#6D28D9', '#DB2777', '#EA580C', '#D97706', '#16A34A', '#0D9488', '#0EA5E9', '#2563EB', '#7C3AED', '#334155'];

export const esIcono = (v: string | null | undefined): v is Icono => !!v && v in Ionicons.glyphMap;

/** Círculo con el ícono del perfil; la máquina se muestra con un chip. */
export function AvatarJugador({ icono, color, tamano = 44, maquina = false, nombre }: { icono?: string | null; color?: string | null; tamano?: number; maquina?: boolean; nombre?: string }) {
  const i: Icono = maquina ? 'hardware-chip' : esIcono(icono) ? icono : 'person';
  return (
    <View className="items-center justify-center" style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: maquina ? '#334155' : (color ?? colores.secundario) }} accessibilityLabel={nombre ? `Perfil de ${nombre}` : undefined}>
      <Ionicons name={i} size={tamano * 0.5} color={colores.blanco} />
    </View>
  );
}

/** Nombre corto para mostrar (la máquina cuando no hay perfil). */
export const nombreLado = (nombre: string | null | undefined) => nombre ?? 'La máquina';

/** Etiqueta inline: avatar pequeño y nombre. */
export function ChipJugador({ nombre, icono, color, maquina }: { nombre: string; icono?: string | null; color?: string | null; maquina?: boolean }) {
  return (
    <View className="flex-row items-center gap-[6px]">
      <AvatarJugador icono={icono} color={color} tamano={24} maquina={maquina} />
      <Text className="text-[14px] font-negrita text-tinta dark:text-noche-tinta" numberOfLines={1}>
        {nombre}
      </Text>
    </View>
  );
}
