import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { MODOS } from '../../lib/juego/partida';
import { colores } from '../../theme';
import { AvatarJugador, nombreLado } from '../juego/AvatarJugador';
import { Text } from '../Texto';
import { Hoja, IconoMarca, OpcionHoja, Pulsa, Separador, TituloSeccion } from '../ui';
import type { DatosInicio } from './useInicio';

/** Series sin terminar y el torneo en juego. */
export function Pendientes({ d }: { d: DatosInicio }) {
  if (!d.abiertas.length && !d.torneoActivo) return null;
  return (
    <View className="gap-[12px]">
      <TituloSeccion titulo="Para continuar" />
      <Hoja relleno={12}>
        {d.abiertas.slice(0, 3).map((s, i) => (
          <View key={s.id}>
            {i ? <Separador /> : null}
            <OpcionHoja icono="layers" texto={`${nombreLado(s.nombre_x)} contra ${nombreLado(s.nombre_o)}`} detalle={`${MODOS[s.modo].texto} · al mejor de ${s.mejor_de}`} onPress={() => router.push(`/partida?serie=${s.id}`)} />
          </View>
        ))}
        {d.torneoActivo ? (
          <>
            {d.abiertas.length ? <Separador /> : null}
            <OpcionHoja icono="trophy" texto={d.torneoActivo.nombre} detalle={`Torneo · ${d.torneoActivo.jugados} de ${d.torneoActivo.total} cruces`} onPress={() => router.push(`/torneo/${d.torneoActivo!.id}`)} />
          </>
        ) : null}
      </Hoja>
    </View>
  );
}

const MEDALLAS = ['#F59E0B', '#94A3B8', '#B45309'];

/** Podio: los tres mejores del ranking. */
export function Podio({ d }: { d: DatosInicio }) {
  if (!d.top.length) return null;
  return (
    <View className="gap-[12px]">
      <TituloSeccion titulo="Podio del ranking" accion="Ver todo" onAccion={() => router.push('/ranking')} />
      <Hoja relleno={12} className="gap-[4px]">
        {d.top.map((j, i) => (
          <Pulsa key={j.id} onPress={() => router.push(`/jugador/${j.id}`)} accessibilityLabel={`Puesto ${i + 1}: ${j.nombre}, ${j.elo} puntos`} className="flex-row items-center gap-[12px] py-[6px] min-h-[52px]">
            <View className="w-[28px] h-[28px] rounded-[14px] items-center justify-center" style={{ backgroundColor: MEDALLAS[i] }}>
              <Text className="text-white text-[13px] font-extra">{i + 1}</Text>
            </View>
            <AvatarJugador icono={j.icono} color={j.color} tamano={38} />
            <View className="flex-1">
              <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
                {j.nombre}
              </Text>
              <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                {j.victorias} victorias · {j.partidas} partidas
              </Text>
            </View>
            <Text className="text-[16px] font-extra text-marca dark:text-noche-marca">{j.elo}</Text>
          </Pulsa>
        ))}
      </Hoja>
    </View>
  );
}

/** Última partida jugada con acceso a su repetición, y resumen de logros. */
export function UltimaPartida({ d }: { d: DatosInicio }) {
  const p = d.ultimaPartida;
  return (
    <View className="gap-[12px]">
      <TituloSeccion titulo="Tu actividad" accion="Historial" onAccion={() => router.push('/historial')} />
      <Hoja relleno={12}>
        {p ? (
          <>
            <OpcionHoja icono="play-circle" texto="Ver la última repetición" detalle={`${MODOS[p.modo].texto} · ${p.resultado === 'empate' ? 'empate' : `ganó ${p.resultado}`}`} onPress={() => router.push(`/repeticion/${p.id}`)} />
            <Separador />
          </>
        ) : null}
        <OpcionHoja icono="medal" texto="Logros y medallas" detalle={`${d.logros} desbloqueados`} onPress={() => router.push('/logros')} />
        <Separador />
        <OpcionHoja icono="stats-chart" texto="Estadísticas" detalle={`${d.totalPartidas} partidas en esta cuenta`} onPress={() => router.push('/estadisticas')} />
        <Separador />
        <OpcionHoja icono="color-palette" texto="Temas de fichas y tableros" detalle="Se desbloquean con logros" onPress={() => router.push('/temas')} />
      </Hoja>
    </View>
  );
}

/** Primer uso: invita a crear perfiles para los duelos. */
export function SinPerfiles() {
  return (
    <Hoja className="flex-row items-center gap-[12px]">
      <IconoMarca icono="person-add" tamano={46} />
      <View className="flex-1">
        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">Agrega a tus rivales</Text>
        <Text className="text-[13px] text-gris dark:text-noche-gris">Crea un perfil por cada persona que juega en este teléfono.</Text>
      </View>
      <Pulsa onPress={() => router.push('/jugadores')} accessibilityLabel="Crear perfiles" className="w-[44px] h-[44px] rounded-[22px] bg-marca items-center justify-center">
        <Ionicons name="add" size={24} color={colores.blanco} />
      </Pulsa>
    </Hoja>
  );
}
