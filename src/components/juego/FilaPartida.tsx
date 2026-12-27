import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { PartidaConNombres } from '../../db/partidas';
import { horaCorta } from '../../lib/format';
import { desenlace, MODOS } from '../../lib/juego/partida';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { nombreLado } from './AvatarJugador';

const TONO = { victoria: colores.exito, derrota: colores.peligro, empate: colores.aviso };

/** Fila de una partida: quiénes, cómo terminó (desde el punto de vista de un perfil si se indica) y hora. */
export function FilaPartida({ p, perfilId, onLongPress }: { p: PartidaConNombres; perfilId?: number; onLongPress?: () => void }) {
  const x = nombreLado(p.nombre_x);
  const o = nombreLado(p.nombre_o);
  const d = perfilId != null ? desenlace(p, perfilId) : null;
  const texto = p.resultado === 'empate' ? 'Empate' : `Ganó ${p.resultado === 'X' ? x : o}`;
  const color = d ? TONO[d] : p.resultado === 'empate' ? colores.aviso : colores.secundario;
  return (
    <Pulsa onPress={() => router.push(`/repeticion/${p.id}`)} onLongPress={onLongPress} accessibilityLabel={`${x} contra ${o}. ${texto}. ${horaCorta(p.creado_en)}`} accessibilityHint="Abre la repetición" className="flex-row items-center gap-[12px] py-[8px] min-h-[60px]">
      <View className="w-[42px] h-[42px] rounded-[14px] items-center justify-center" style={{ backgroundColor: `${color}22` }}>
        <Ionicons name={MODOS[p.modo].icono as 'people'} size={20} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
          {x} <Text className="text-gris dark:text-noche-gris font-media">contra</Text> {o}
        </Text>
        <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
          {MODOS[p.modo].texto}
          {p.torneo ? ` · ${p.torneo}` : ''} · {horaCorta(p.creado_en)}
        </Text>
      </View>
      <Text className="text-[13px] font-extra" style={{ color }}>
        {d === 'victoria' ? 'Victoria' : d === 'derrota' ? 'Derrota' : texto}
      </Text>
    </Pulsa>
  );
}
