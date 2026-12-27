import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import { leerAvatar, leerFoto } from '../lib/avatar';
import { colores } from '../theme';
import { Text } from './Texto';

/** Avatar de la cuenta: la foto o el ícono y color elegidos en Ajustes, o la inicial si no eligió. */
export function AvatarUsuario({ nombre, avatar, tamano = 60, borde = true }: { nombre: string; avatar: string | null | undefined; tamano?: number; borde?: boolean }) {
  const foto = leerFoto(avatar);
  const a = foto ? null : leerAvatar(avatar);
  return (
    <View
      className={`items-center justify-center overflow-hidden ${borde ? 'border-[2.5px] border-[rgba(255,255,255,0.85)]' : ''}`}
      style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: a?.color ?? 'rgba(30,27,75,0.45)' }}
      accessibilityLabel={`Usuario ${nombre}`}
    >
      {foto ? (
        <Image source={{ uri: foto }} style={{ width: tamano, height: tamano }} resizeMode="cover" accessibilityIgnoresInvertColors />
      ) : a ? (
        <Ionicons name={a.icono} size={tamano * 0.5} color={colores.blanco} />
      ) : (
        <Text className="text-white font-extra" style={{ fontSize: tamano * 0.43 }}>
          {nombre.trim().charAt(0).toUpperCase() || '?'}
        </Text>
      )}
    </View>
  );
}
