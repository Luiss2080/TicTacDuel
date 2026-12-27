import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado, Pulsa, usePantalla } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; oscuro?: boolean };

/** Accesos grandes del inicio: duelo, máquina, torneo y ranking. */
export function AccesosJuego({ revancha }: { revancha: (() => void) | null }) {
  const accesos: Acceso[] = [
    { icono: 'people', titulo: 'Duelo', detalle: 'Dos personas, un teléfono', ruta: '/jugar?modo=duelo' },
    { icono: 'hardware-chip', titulo: 'Contra la máquina', detalle: 'Fácil, media o imposible', ruta: '/jugar?modo=maquina', oscuro: true },
    { icono: 'trophy', titulo: 'Torneo', detalle: 'Llave de 4 u 8', ruta: '/torneo-nuevo', oscuro: true },
    { icono: 'podium', titulo: 'Ranking', detalle: 'Puntos ELO', ruta: '/ranking' },
  ];
  // Dos por fila en el teléfono y los cuatro en una fila en la tablet.
  const { columnas } = usePantalla();
  const ancho = columnas > 1 ? 'w-[23.5%]' : 'w-[48.5%]';
  return (
    <View className="gap-[10px]">
      <View className="flex-row flex-wrap justify-between gap-y-[10px]">
        {accesos.map((a) => (
          <Pulsa key={a.titulo} onPress={() => router.push(a.ruta)} accessibilityLabel={`${a.titulo}: ${a.detalle}`} className={`${ancho} rounded-[22px] overflow-hidden min-h-[118px] p-[14px] justify-between`}>
            <FondoDegradado colores={a.oscuro ? degradados.oscuro : degradados.boton} radio={22} />
            <View className="w-[40px] h-[40px] rounded-[14px] bg-[rgba(255,255,255,0.18)] items-center justify-center">
              <Ionicons name={a.icono} size={22} color={colores.blanco} />
            </View>
            <View>
              <Text className="text-white text-[16px] font-extra">{a.titulo}</Text>
              <Text className="text-[rgba(255,255,255,0.85)] text-[12.5px] font-media" numberOfLines={2}>
                {a.detalle}
              </Text>
            </View>
          </Pulsa>
        ))}
      </View>
      {revancha ? (
        <Pulsa onPress={revancha} accessibilityLabel="Revancha de la última serie" className="flex-row items-center gap-[10px] rounded-[18px] border-[2px] border-dashed border-primario px-[14px] py-[12px] bg-white dark:bg-noche-superficie">
          <Ionicons name="repeat" size={22} color={colores.secundario} />
          <Text className="flex-1 text-[14.5px] font-extra text-marca dark:text-noche-marca">Revancha de tu última serie</Text>
          <Ionicons name="chevron-forward" size={18} color={colores.secundario} />
        </Pulsa>
      ) : null}
    </View>
  );
}
