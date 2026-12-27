import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';

type Icono = keyof typeof Ionicons.glyphMap;
type Item = { clave: string; titulo: string; icono: Icono; iconoActivo: Icono; ruta: Href };

const INICIO: Item = { clave: 'inicio', titulo: 'Inicio', icono: 'home-outline', iconoActivo: 'home', ruta: '/' };
const RANKING: Item = { clave: 'ranking', titulo: 'Ranking', icono: 'podium-outline', iconoActivo: 'podium', ruta: '/ranking' };
const TORNEOS: Item = { clave: 'torneos', titulo: 'Torneos', icono: 'trophy-outline', iconoActivo: 'trophy', ruta: '/torneos' };
const AJUSTES: Item = { clave: 'ajustes', titulo: 'Perfil', icono: 'person-circle-outline', iconoActivo: 'person-circle', ruta: '/ajustes' };

/** Botón central elevado (como «Pagar» en CrucePass): armar un duelo o jugar contra la máquina. */
const CENTRO = { clave: 'jugar', titulo: 'Jugar', icono: 'game-controller' as Icono, ruta: '/jugar' as Href };

/** Alto de la barra y cuánto sobresale el botón central. */
const ALTO_BARRA = 66;
const SOBRESALE = 26;
export const ALTO_TOTAL_BARRA = ALTO_BARRA + SOBRESALE;

/** Barra inferior oscura con botón central elevado «Jugar». */
export function BarraInferior({ activa }: { activa: string }) {
  const izquierda = [INICIO, RANKING];
  const derecha = [TORNEOS, AJUSTES];
  const centro = CENTRO;

  const item = (i: Item) => {
    const esActiva = i.clave === activa;
    return (
      <Pressable
        key={i.clave}
        accessibilityRole="tab"
        accessibilityLabel={i.titulo}
        accessibilityState={{ selected: esActiva }}
        onPress={() => {
          if (!esActiva) router.navigate(i.ruta);
        }}
        className="flex-1 items-center justify-center gap-[3px]" style={{ height: ALTO_BARRA }}
      >
        <Ionicons name={esActiva ? i.iconoActivo : i.icono} size={24} color={esActiva ? colores.blanco : '#A78BFA'} />
        <Text className={`text-[12px] ${esActiva ? 'text-white font-extra' : 'font-media text-[#A78BFA]'}`} numberOfLines={1}>
          {i.titulo}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="mx-[12px]" style={{ height: ALTO_TOTAL_BARRA }} accessibilityRole="tablist">
      <View className="shadow-[0_6px_16px_rgba(0,0,0,0.25)] absolute left-0 right-0 bottom-0 rounded-[28px] bg-oscuro" style={{ height: ALTO_BARRA }}>
        <FondoDegradado colores={degradados.oscuro} radio={28} direccion="vertical" />
      </View>
      <View className="flex-1 flex-row items-end px-[6px]">
        {izquierda.map(item)}
        <Pulsa
          accessibilityLabel={centro.titulo}
          accessibilityState={{ selected: activa === centro.clave }}
          onPress={() => activa !== centro.clave && router.navigate(centro.ruta)}
          className="flex-[1.15] items-center justify-end pb-[9px] gap-[3px]" style={{ height: ALTO_TOTAL_BARRA }}
        >
          <View className="shadow-[0_4px_10px_rgba(109,40,217,0.45)] w-[62px] h-[62px] rounded-[31px] items-center justify-center border-[4px] border-fondo-claro dark:border-noche-fondo bg-primario">
            <FondoDegradado colores={degradados.icono} radio={31} />
            <Ionicons name={centro.icono} size={28} color={colores.blanco} />
          </View>
          <Text className="text-[12px] text-claro font-extra">{centro.titulo}</Text>
        </Pulsa>
        {derecha.map(item)}
      </View>
    </View>
  );
}
