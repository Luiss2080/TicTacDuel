import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { ChipJugador, nombreLado } from '../../src/components/juego/AvatarJugador';
import { TableroJuego } from '../../src/components/juego/TableroJuego';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, TituloSeccion, usePantalla } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { obtenerPartida } from '../../src/db/partidas';
import { compartir, textoResultado } from '../../src/lib/compartir';
import { fechaMedia } from '../../src/lib/fechas';
import { formatearDuracion, horaCorta } from '../../src/lib/format';
import { MODOS } from '../../src/lib/juego/partida';
import { ganador, jugadasDeTexto, nombreCasilla, rival, tableroDesdeJugadas } from '../../src/lib/juego/tablero';
import { temaTablero } from '../../src/lib/juego/temas';
import { usePreferencias } from '../../src/preferencias';
import { colores } from '../../src/theme';

/** Repetición jugada a jugada: avance automático, paso a paso y lista de jugadas. */
export default function Repeticion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const db = useSQLiteContext();
  const { ancho } = usePantalla();
  const { datos: p, error } = useCarga(() => obtenerPartida(db, usuario?.id ?? 0, Number(id)));
  const jugadas = useMemo(() => jugadasDeTexto(p?.jugadas), [p?.jugadas]);
  const [paso, setPaso] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(true);
  const tema = temaTablero(prefs.tablero);

  // Al llegar a la última jugada la reproducción se detiene sola.
  const enMarcha = reproduciendo && paso < jugadas.length;
  useEffect(() => {
    if (!enMarcha || !p) return;
    const t = setTimeout(() => setPaso((x) => x + 1), paso === 0 ? 500 : 800);
    return () => clearTimeout(t);
  }, [enMarcha, p, paso]);

  const encabezado = <EncabezadoApp titulo="Repetición" subtitulo={p ? `${MODOS[p.modo].texto} · ${fechaMedia(p.creado_en)} ${horaCorta(p.creado_en)}` : undefined} onAtras={volver(router)} acciones={p ? <BotonRedondo icono="share-social-outline" etiqueta="Compartir" onPress={() => void compartir(textoResultado({ x: nombreLado(p.nombre_x), o: nombreLado(p.nombre_o), resultado: p.resultado, jugadas, empieza: p.empieza, victoriasX: p.resultado === 'X' ? 1 : 0, victoriasO: p.resultado === 'O' ? 1 : 0 }))} /> : undefined} />;

  if (error || p === null) return <Pantalla encabezado={encabezado}><Aviso titulo="No se encontró la partida" icono="alert-circle" accion="Volver" onAccion={volver(router)} /></Pantalla>;
  if (!p) return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;

  const tablero = tableroDesdeJugadas(jugadas.slice(0, paso), p.empieza);
  const linea = paso === jugadas.length ? (ganador(tablero)?.linea ?? null) : null;
  const fichaDe = (i: number) => (i % 2 === 0 ? p.empieza : rival(p.empieza));
  const nombre = (f: 'X' | 'O') => nombreLado(f === 'X' ? p.nombre_x : p.nombre_o);
  const control = (icono: keyof typeof Ionicons.glyphMap, etiqueta: string, accion: () => void, activo = true) => (
    <Pulsa onPress={() => activo && accion()} accessibilityLabel={etiqueta} accessibilityState={{ disabled: !activo }} className={`w-[50px] h-[50px] rounded-[25px] items-center justify-center bg-crema dark:bg-noche-suave ${activo ? '' : 'opacity-40'}`}>
      <Ionicons name={icono} size={22} color={colores.secundario} />
    </Pulsa>
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja className="gap-[10px]">
          <View className="flex-row justify-between items-center flex-wrap gap-[8px]">
            <ChipJugador nombre={`${nombre('X')} (X)`} icono={p.icono_x} color={p.color_x} maquina={p.jugador_x == null} />
            <Text className="text-[13px] font-extra text-gris dark:text-noche-gris">contra</Text>
            <ChipJugador nombre={`${nombre('O')} (O)`} icono={p.icono_o} color={p.color_o} maquina={p.jugador_o == null} />
          </View>
          <View className="flex-row gap-[6px] flex-wrap">
            <Insignia texto={p.resultado === 'empate' ? 'Empate' : `Ganó ${nombre(p.resultado)}`} tono={p.resultado === 'empate' ? 'aviso' : 'exito'} icono={p.resultado === 'empate' ? 'hand-left' : 'trophy'} />
            <Insignia texto={`${jugadas.length} jugadas`} tono="neutro" icono="grid" />
            <Insignia texto={formatearDuracion(p.duracion_seg)} tono="neutro" icono="time" />
            {p.torneo ? <Insignia texto={p.torneo} tono="marca" icono="trophy" /> : null}
          </View>
        </Hoja>
      </Aparece>

      <View className="items-center gap-[12px]">
        <TableroJuego tablero={tablero} tamano={Math.min(ancho - 32, 400)} tema={tema} fichas={prefs.fichas} bloqueado linea={linea} ultima={paso ? jugadas[paso - 1] : null} />
        <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta" accessibilityLiveRegion="polite">
          {paso === 0 ? `Empieza ${nombre(p.empieza)}` : `Jugada ${paso} de ${jugadas.length}: ${nombre(fichaDe(paso - 1))} en ${nombreCasilla(jugadas[paso - 1])}`}
        </Text>
        <View className="flex-row gap-[10px]">
          {control('play-skip-back', 'Al inicio', () => { setReproduciendo(false); setPaso(0); }, paso > 0)}
          {control('chevron-back', 'Jugada anterior', () => { setReproduciendo(false); setPaso((x) => x - 1); }, paso > 0)}
          {control(enMarcha ? 'pause' : 'play', enMarcha ? 'Pausar' : 'Reproducir', () => { if (paso >= jugadas.length) { setPaso(0); setReproduciendo(true); } else setReproduciendo((v) => !v); })}
          {control('chevron-forward', 'Jugada siguiente', () => { setReproduciendo(false); setPaso((x) => x + 1); }, paso < jugadas.length)}
          {control('play-skip-forward', 'Al final', () => { setReproduciendo(false); setPaso(jugadas.length); }, paso < jugadas.length)}
        </View>
      </View>

      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo="Jugadas" subtitulo="Toca una para ir a ese momento" />
        <Hoja relleno={10} className="gap-[4px]">
          {jugadas.map((c, i) => (
            <Pulsa key={i} onPress={() => { setReproduciendo(false); setPaso(i + 1); }} accessibilityLabel={`Jugada ${i + 1}: ${fichaDe(i)} en ${nombreCasilla(c)}`} className={`flex-row items-center gap-[10px] px-[10px] min-h-[44px] rounded-[14px] ${paso === i + 1 ? 'bg-crema dark:bg-noche-suave' : ''}`}>
              <Text className="w-[26px] text-[13px] font-extra text-gris dark:text-noche-gris">{i + 1}.</Text>
              <Text className="text-[14px] font-extra" style={{ color: fichaDe(i) === 'X' ? colores.fichaX : colores.fichaO }}>{fichaDe(i)}</Text>
              <Text className="flex-1 text-[14px] text-tinta dark:text-noche-tinta">{nombre(fichaDe(i))} · {nombreCasilla(c)}</Text>
            </Pulsa>
          ))}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
