import { View } from 'react-native';

import type { Ficha as TipoFicha } from '../../lib/juego/tablero';
import type { EstiloFichas, TemaTablero } from '../../lib/juego/temas';
import { Text } from '../Texto';
import { AvatarJugador } from './AvatarJugador';
import { Ficha } from './Ficha';

export type Lado = { nombre: string; icono?: string | null; color?: string | null; maquina?: boolean; elo?: number | null; victorias: number };

type Props = { x: Lado; o: Lado; turno: TipoFicha | null; tema: TemaTablero; fichas: EstiloFichas; empates: number; restante?: number | null; total?: number };

function Tarjeta({ lado, ficha, activo, tema, fichas, restante, total }: { lado: Lado; ficha: TipoFicha; activo: boolean; tema: TemaTablero; fichas: EstiloFichas; restante?: number | null; total?: number }) {
  const color = ficha === 'X' ? tema.colorX : tema.colorO;
  const avance = restante != null && total ? Math.max(0, restante / total) : null;
  return (
    <View
      className={`flex-1 rounded-[20px] p-[10px] gap-[6px] border-[2px] ${activo ? 'bg-white dark:bg-noche-superficie' : 'bg-crema dark:bg-noche-suave border-transparent'}`}
      style={activo ? { borderColor: color } : undefined}
      accessibilityLabel={`${lado.nombre}, ficha ${ficha}, ${lado.victorias} victorias${activo ? ', le toca' : ''}`}
    >
      <View className="flex-row items-center gap-[8px]">
        <AvatarJugador icono={lado.icono} color={lado.color} maquina={lado.maquina} tamano={36} />
        <View className="flex-1">
          <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {lado.nombre}
          </Text>
          {lado.elo != null ? <Text className="text-[12px] text-gris dark:text-noche-gris">{lado.elo} ELO</Text> : <Text className="text-[12px] text-gris dark:text-noche-gris">{lado.maquina ? 'Máquina' : ' '}</Text>}
        </View>
        <Ficha ficha={ficha} estilo={fichas} color={color} tamano={24} animar={false} />
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="text-[26px] font-extra text-tinta dark:text-noche-tinta">{lado.victorias}</Text>
        {activo ? <Text className="text-[12px] font-extra text-marca dark:text-noche-marca">{lado.maquina ? 'Pensando' : 'Tu turno'}</Text> : null}
      </View>
      {avance != null && activo ? (
        <View className="h-[6px] rounded-pildora bg-linea dark:bg-noche-linea overflow-hidden" accessibilityLabel={`Quedan ${restante} segundos`}>
          <View className="h-full rounded-pildora" style={{ width: `${avance * 100}%`, backgroundColor: avance < 0.34 ? '#EF4444' : color }} />
        </View>
      ) : null}
    </View>
  );
}

/** Marcador de la serie: los dos lados con sus victorias, a quién le toca, empates y el tiempo del turno. */
export function Marcador({ x, o, turno, tema, fichas, empates, restante, total }: Props) {
  return (
    <View className="gap-[8px]">
      <View className="flex-row gap-[10px] items-stretch">
        <Tarjeta lado={x} ficha="X" activo={turno === 'X'} tema={tema} fichas={fichas} restante={restante} total={total} />
        <Tarjeta lado={o} ficha="O" activo={turno === 'O'} tema={tema} fichas={fichas} restante={restante} total={total} />
      </View>
      <Text className="text-center text-[12.5px] font-negrita text-gris dark:text-noche-gris">{empates === 1 ? '1 empate' : `${empates} empates`}</Text>
    </View>
  );
}
