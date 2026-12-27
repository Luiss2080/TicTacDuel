import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { categoria } from '../../lib/juego/elo';
import { porcentaje } from '../../lib/format';
import { colores } from '../../theme';
import { AvatarJugador } from '../juego/AvatarJugador';
import { Text } from '../Texto';
import { BarraAvance, Contador, Hoja, Insignia, Pulsa } from '../ui';
import type { DatosInicio } from './useInicio';

const TONO_CATEGORIA = { bronce: 'aviso', plata: 'neutro', oro: 'aviso', diamante: 'marca' } as const;

/** Hoja principal del inicio: tu ELO animado, categoría, puesto en el ranking y balance. */
export function TarjetaPerfil({ d }: { d: DatosInicio }) {
  const t = d.titular;
  if (!t) return null;
  const cat = categoria(t.elo);
  const b = d.balance!;
  return (
    <Hoja curva className="gap-[14px]">
      <Pulsa onPress={() => router.push(`/jugador/${t.id}`)} accessibilityLabel={`Tu perfil: ${t.elo} puntos ELO, categoría ${cat.nombre}`} className="flex-row items-center gap-[14px]">
        <AvatarJugador icono={t.icono} color={t.color} tamano={58} />
        <View className="flex-1">
          <Text className="text-[13px] font-negrita text-gris dark:text-noche-gris">Tus puntos ELO</Text>
          <Contador valor={t.elo} className="text-[34px] font-extra text-tinta dark:text-noche-tinta leading-[40px]" />
          <View className="flex-row gap-[6px] flex-wrap">
            <Insignia texto={cat.nombre} tono={TONO_CATEGORIA[cat.tono]} icono="diamond" />
            {d.posicion ? <Insignia texto={`Puesto ${d.posicion} de ${d.perfiles}`} tono="marca" icono="podium" /> : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colores.textoSuave} />
      </Pulsa>
      <View className="flex-row gap-[8px]">
        {[
          { t: 'Victorias', v: b.victorias, c: 'text-exito' },
          { t: 'Empates', v: b.empates, c: 'text-aviso' },
          { t: 'Derrotas', v: b.derrotas, c: 'text-peligro dark:text-[#F87171]' },
          { t: 'Racha', v: d.racha?.actual ?? 0, c: 'text-marca dark:text-noche-marca' },
        ].map((x) => (
          <View key={x.t} className="flex-1 items-center bg-crema dark:bg-noche-suave rounded-[16px] py-[10px]">
            <Text className={`text-[20px] font-extra ${x.c}`}>{x.v}</Text>
            <Text className="text-[12px] font-negrita text-gris dark:text-noche-gris">{x.t}</Text>
          </View>
        ))}
      </View>
      {b.total ? (
        <View className="gap-[6px]">
          <View className="flex-row justify-between">
            <Text className="text-[13px] font-negrita text-gris dark:text-noche-gris">Efectividad</Text>
            <Text className="text-[13px] font-extra text-tinta dark:text-noche-tinta">{porcentaje(b.efectividad)}</Text>
          </View>
          <BarraAvance valor={b.efectividad} />
        </View>
      ) : (
        <Text className="text-[13.5px] text-gris dark:text-noche-gris">Juega tu primera partida para empezar a sumar puntos.</Text>
      )}
    </Hoja>
  );
}
