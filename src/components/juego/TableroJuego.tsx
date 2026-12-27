import { useEffect, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { nombreCasilla, type Tablero } from '../../lib/juego/tablero';
import type { EstiloFichas, TemaTablero } from '../../lib/juego/temas';
import { useReducirMovimiento } from '../ui/movimiento';
import { Ficha } from './Ficha';

type Props = {
  tablero: Tablero;
  tamano: number;
  tema: TemaTablero;
  fichas: EstiloFichas;
  onJugar?: (i: number) => void;
  bloqueado?: boolean;
  linea?: readonly number[] | null;
  ultima?: number | null;
  pista?: number | null;
  /** En la repetición las fichas no saltan al redibujar. */
  animar?: boolean;
};

const centro = (i: number, lado: number) => ({ x: ((i % 3) + 0.5) * (lado / 3), y: (Math.floor(i / 3) + 0.5) * (lado / 3) });

/** Línea ganadora que se dibuja de punta a punta. */
function LineaGanadora({ linea, lado, color }: { linea: readonly number[]; lado: number; color: string }) {
  const reducir = useReducirMovimiento();
  const a = centro(linea[0], lado);
  const b = centro(linea[2], lado);
  // Se alarga un poco más allá de los centros para que cruce las fichas completas.
  const dx = (b.x - a.x) * 0.18;
  const dy = (b.y - a.y) * 0.18;
  const largo = Math.hypot(b.x - a.x + 2 * dx, b.y - a.y + 2 * dy);
  // Se anima un número y se pasa como prop normal: un Line animado mete props de RN en el SVG de la web.
  const [desfase, setDesfase] = useState(reducir ? 0 : largo);
  useEffect(() => {
    if (reducir) return;
    const avance = new Animated.Value(largo);
    const id = avance.addListener(({ value }) => setDesfase(value));
    Animated.timing(avance, { toValue: 0, duration: 420, delay: 120, useNativeDriver: false }).start();
    return () => avance.removeListener(id);
  }, [largo, reducir]);
  return (
    <View pointerEvents="none" className="absolute left-0 top-0" style={{ width: lado, height: lado }}>
      <Svg width={lado} height={lado}>
        <Line x1={a.x - dx} y1={a.y - dy} x2={b.x + dx} y2={b.y + dy} stroke={color} strokeWidth={lado * 0.035} strokeLinecap="round" strokeDasharray={`${largo}`} strokeDashoffset={desfase} opacity={0.92} />
      </Svg>
    </View>
  );
}

/** Tablero 3x3 con los colores del tema, línea ganadora animada, última jugada y pista resaltadas. */
export function TableroJuego({ tablero, tamano, tema, fichas, onJugar, bloqueado, linea, ultima, pista, animar = true }: Props) {
  const espacio = Math.round(tamano * 0.025);
  const casilla = (tamano - espacio * 4) / 3;
  return (
    <View className="rounded-[28px] self-center" style={{ width: tamano, height: tamano, backgroundColor: tema.fondo, padding: espacio }} accessibilityRole="none" accessibilityLabel="Tablero">
      <View className="flex-row flex-wrap" style={{ gap: espacio }}>
        {tablero.map((c, i) => {
          const enLinea = !!linea?.includes(i);
          const libre = c === null && !bloqueado && !!onJugar;
          return (
            <Pressable
              key={i}
              onPress={libre ? () => onJugar?.(i) : undefined}
              disabled={!libre}
              accessibilityRole="button"
              accessibilityLabel={`${nombreCasilla(i)}: ${c ? `ficha ${c}` : pista === i ? 'vacía, jugada sugerida' : 'vacía'}`}
              accessibilityState={{ disabled: !libre }}
              className="items-center justify-center rounded-[18px] active:opacity-80"
              style={{
                width: casilla,
                height: casilla,
                backgroundColor: enLinea ? tema.ganadora : tema.casilla,
                borderWidth: ultima === i || pista === i ? 3 : 1.5,
                borderColor: pista === i ? '#F59E0B' : ultima === i ? (c === 'X' ? tema.colorX : tema.colorO) : tema.linea,
                borderStyle: pista === i ? 'dashed' : 'solid',
              }}
            >
              {c ? <Ficha ficha={c} estilo={fichas} color={c === 'X' ? tema.colorX : tema.colorO} tamano={casilla * 0.72} animar={animar} tenue={!!linea && !enLinea} /> : null}
            </Pressable>
          );
        })}
      </View>
      {linea ? <LineaGanadora key={linea.join('-')} linea={linea} lado={tamano} color={tema.clave === 'claro' || tema.clave === 'dorado' ? '#4C1D95' : '#FFFFFF'} /> : null}
    </View>
  );
}
