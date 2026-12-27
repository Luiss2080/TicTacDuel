import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { textoCambio } from '../../lib/juego/elo';
import { LOGROS } from '../../lib/juego/logros';
import type { Resultado } from '../../lib/juego/tablero';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Aparece, BotonDegradado, Hoja, Insignia } from '../ui';
import type { Final } from './usePartida';

type Props = {
  final: Final;
  nombreX: string;
  nombreO: string;
  serieGanador: Resultado | null;
  esTorneo: boolean;
  onSiguiente: () => void;
  onRevancha: () => void;
  onCompartir: () => void;
  onRepeticion: () => void;
  onSalir: () => void;
};

function CambioElo({ nombre, par }: { nombre: string; par: [number, number] | null }) {
  if (!par) return null;
  const sube = par[1] >= par[0];
  return (
    <View className="flex-row items-center justify-between bg-crema dark:bg-noche-suave rounded-[14px] px-[12px] py-[8px]">
      <Text className="text-[14px] font-negrita text-tinta dark:text-noche-tinta">{nombre}</Text>
      <Text className={`text-[14px] font-extra ${sube ? 'text-exito' : 'text-peligro dark:text-[#F87171]'}`}>
        {par[1]} ELO ({textoCambio(par[0], par[1])})
      </Text>
    </View>
  );
}

/** Tarjeta de fin de partida: quién ganó, cambios de ELO, logros nuevos y qué hacer después. */
export function ResultadoPartida({ final, nombreX, nombreO, serieGanador, esTorneo, onSiguiente, onRevancha, onCompartir, onRepeticion, onSalir }: Props) {
  const r = final.resultado;
  const titulo = r === 'empate' ? 'Empate' : `Ganó ${r === 'X' ? nombreX : nombreO}`;
  const serie = serieGanador ? (serieGanador === 'empate' ? 'La serie terminó igualada' : `${serieGanador === 'X' ? nombreX : nombreO} se lleva la serie`) : null;
  return (
    <Aparece>
      <Hoja className="gap-[12px]" relleno={18}>
        <View className="flex-row items-center gap-[12px]" accessibilityLiveRegion="polite">
          <View className="w-[52px] h-[52px] rounded-[26px] items-center justify-center" style={{ backgroundColor: r === 'empate' ? colores.aviso : colores.exito }}>
            <Ionicons name={r === 'empate' ? 'hand-left' : 'trophy'} size={26} color={colores.blanco} />
          </View>
          <View className="flex-1">
            <Text className="text-[22px] font-extra text-tinta dark:text-noche-tinta">{titulo}</Text>
            {serie ? <Text className="text-[14px] font-negrita text-marca dark:text-noche-marca">{serie}</Text> : <Text className="text-[13.5px] text-gris dark:text-noche-gris">La serie sigue</Text>}
          </View>
        </View>
        <CambioElo nombre={nombreX} par={final.registro.eloX} />
        <CambioElo nombre={nombreO} par={final.registro.eloO} />
        {final.logros.length ? (
          <View className="gap-[6px]">
            <Text className="text-[13px] font-extra text-tinta dark:text-noche-tinta">Logros desbloqueados</Text>
            <View className="flex-row flex-wrap gap-[6px]">
              {final.logros.map((c) => (
                <Insignia key={c} texto={LOGROS.find((l) => l.clave === c)?.titulo ?? c} tono="exito" icono="medal" />
              ))}
            </View>
          </View>
        ) : null}
        {!serieGanador ? <BotonDegradado texto="Siguiente partida" icono="play" onPress={onSiguiente} /> : esTorneo ? <BotonDegradado texto="Volver a la llave" icono="git-network" onPress={onSalir} /> : <BotonDegradado texto="Revancha" icono="repeat" onPress={onRevancha} />}
        <View className="flex-row gap-[8px]">
          <BotonDegradado texto="Compartir" icono="share-social" variante="contorno" onPress={onCompartir} className="flex-1" />
          <BotonDegradado texto="Repetición" icono="play-circle" variante="contorno" onPress={onRepeticion} className="flex-1" />
        </View>
        {serieGanador && !esTorneo ? <BotonDegradado texto="Volver al inicio" icono="home" variante="contorno" onPress={onSalir} /> : null}
      </Hoja>
    </Aparece>
  );
}
