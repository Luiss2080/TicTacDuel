import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { usePaleta } from '../vista';

const TONOS = {
  marca: { fondo: colores.crema, borde: colores.claro, texto: colores.secundario },
  exito: { fondo: '#DCFCE7', borde: '#BBF7D0', texto: '#15803D' },
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#B45309' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  neutro: { fondo: '#F1F5F9', borde: '#E2E8F0', texto: '#475569' },
  oscuro: { fondo: colores.oscuro, borde: colores.oscuro, texto: colores.blanco },
} as const;

/** Los mismos tonos sobre fondo oscuro: fondo translúcido y texto claro para que se lean. */
const TONOS_OSCURO: Record<keyof typeof TONOS, { fondo: string; borde: string; texto: string }> = {
  marca: { fondo: 'rgba(139,92,246,0.2)', borde: 'rgba(139,92,246,0.45)', texto: '#C4B5FD' },
  exito: { fondo: 'rgba(22,163,74,0.18)', borde: 'rgba(22,163,74,0.4)', texto: '#86EFAC' },
  aviso: { fondo: 'rgba(217,119,6,0.18)', borde: 'rgba(217,119,6,0.4)', texto: '#FCD34D' },
  peligro: { fondo: 'rgba(220,38,38,0.18)', borde: 'rgba(220,38,38,0.4)', texto: '#FCA5A5' },
  neutro: { fondo: 'rgba(148,163,184,0.16)', borde: 'rgba(148,163,184,0.3)', texto: '#CBD5E1' },
  oscuro: { fondo: '#F1EEFF', borde: '#F1EEFF', texto: colores.oscuro },
};

type Props = { texto: string; tono?: keyof typeof TONOS; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta en píldora para estados (Al día, Atrasado, Entregada…). */
export function Insignia({ texto, tono = 'marca', icono }: Props) {
  const t = (usePaleta().oscuro ? TONOS_OSCURO : TONOS)[tono];
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora border self-start" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-[12px] font-extra" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
