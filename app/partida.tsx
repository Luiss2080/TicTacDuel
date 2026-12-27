import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { nombreLado } from '../src/components/juego/AvatarJugador';
import { Marcador } from '../src/components/juego/Marcador';
import { ResultadoPartida } from '../src/components/juego/ResultadoPartida';
import { TableroJuego } from '../src/components/juego/TableroJuego';
import { usePartida } from '../src/components/juego/usePartida';
import { Text } from '../src/components/Texto';
import { Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, usePantalla, useDialogos } from '../src/components/ui';
import { abandonarSerie, revancha } from '../src/db/partidas';
import { compartir, textoResultado } from '../src/lib/compartir';
import { DIFICULTADES } from '../src/lib/juego/minimax';
import { MODOS } from '../src/lib/juego/partida';
import { etiquetaPartida } from '../src/lib/juego/serie';
import { temaTablero } from '../src/lib/juego/temas';
import { usePreferencias } from '../src/preferencias';

/** Pantalla de juego: marcador de la serie, tablero, temporizador, pista y resultado. */
export default function Partida() {
  const { serie: param } = useLocalSearchParams<{ serie: string }>();
  const p = usePartida(Number(param));
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const { confirmar, avisar, toast } = useDialogos();
  const db = useSQLiteContext();
  const { ancho } = usePantalla();
  const [saliendo, setSaliendo] = useState(false);
  const tema = temaTablero(prefs.tablero);
  const s = p.serie;
  const lado = Math.min(ancho - 32, 440);

  const salir = () => (s?.torneo_id ? router.replace(`/torneo/${s.torneo_id}`) : router.canGoBack() ? router.back() : router.replace('/'));

  async function atras() {
    if (!s || p.final || s.estado !== 'en_curso' || !p.jugadas.length) return salir();
    const ok = await confirmar({ titulo: '¿Salir de la partida?', mensaje: 'La partida en juego no se guarda. La serie queda abierta para continuarla después.', icono: 'exit-outline', textoAceptar: 'Salir' });
    if (ok) salir();
  }

  async function abandonar() {
    if (!s || !usuario) return;
    const ok = await confirmar({ titulo: '¿Abandonar la serie?', mensaje: 'Las partidas ya jugadas quedan en el historial y en el ranking, pero la serie se cierra sin ganador.', icono: 'flag-outline', textoAceptar: 'Abandonar', peligro: true });
    if (!ok) return;
    setSaliendo(true);
    await abandonarSerie(db, usuario.id, s.id);
    toast({ texto: 'Serie abandonada', icono: 'flag' });
    salir();
  }

  async function jugarRevancha() {
    if (!s || !usuario) return;
    try {
      router.replace(`/partida?serie=${await revancha(db, usuario.id, s.id)}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo armar la revancha', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  if (p.error) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Partida" onAtras={salir} />}>
        <Aviso titulo={p.error} icono="alert-circle" accion="Volver" onAccion={salir} />
      </Pantalla>
    );
  }
  if (!s || !p.estado) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Partida" onAtras={salir} />}>
        <Cargando filas={4} />
      </Pantalla>
    );
  }

  const nombreX = nombreLado(s.nombre_x);
  const nombreO = nombreLado(s.nombre_o);
  const numero = p.estado.jugadas + (p.final ? 0 : 1);
  const dificultad = DIFICULTADES.find((d) => d.valor === s.dificultad);
  const etiqueta = p.terminadaSerie && !p.final ? `Serie terminada · ${p.estado.jugadas} ${p.estado.jugadas === 1 ? 'partida' : 'partidas'}` : etiquetaPartida(Math.max(1, numero), s.mejor_de);
  const subtitulo = `${etiqueta}${dificultad ? ` · ${dificultad.texto}` : ''}`;
  const turnoNombre = p.turno === 'X' ? nombreX : p.turno === 'O' ? nombreO : null;
  const puedePista = prefs.pistas && s.modo === 'maquina' && !!p.turno && !p.turnoMaquina;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp titulo={MODOS[s.modo].texto} subtitulo={subtitulo} onAtras={() => void atras()} acciones={puedePista ? <BotonRedondo icono="bulb-outline" etiqueta="Pista" onPress={p.pedirPista} /> : undefined} />
      }
    >
      <Hoja relleno={12}>
        <Marcador
          x={{ nombre: nombreX, icono: s.icono_x, color: s.color_x, maquina: s.jugador_x == null, elo: s.elo_x, victorias: p.estado.victoriasX }}
          o={{ nombre: nombreO, icono: s.icono_o, color: s.color_o, maquina: s.jugador_o == null, elo: s.elo_o, victorias: p.estado.victoriasO }}
          turno={p.turno}
          tema={tema}
          fichas={prefs.fichas}
          empates={p.estado.empates}
          restante={s.temporizador && !p.turnoMaquina ? p.restante : null}
          total={s.temporizador}
        />
      </Hoja>

      <View className="gap-[12px] items-center">
        <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta text-center" accessibilityLiveRegion="polite">
          {turnoNombre ? (p.turnoMaquina ? 'La máquina está pensando…' : `Le toca a ${turnoNombre} (${p.turno})`) : p.final ? 'Partida terminada' : 'Serie terminada'}
        </Text>
        <TableroJuego tablero={p.tablero} tamano={lado} tema={tema} fichas={prefs.fichas} onJugar={p.tocar} bloqueado={!p.turno || p.turnoMaquina} linea={p.final?.linea ?? p.lineaFinal} ultima={p.jugadas[p.jugadas.length - 1] ?? null} pista={p.pista} />
      </View>

      {p.final ? (
        <ResultadoPartida
          final={p.final}
          nombreX={nombreX}
          nombreO={nombreO}
          serieGanador={p.final.registro.serieGanador}
          esTorneo={s.modo === 'torneo'}
          onSiguiente={() => void p.siguiente()}
          onRevancha={() => void jugarRevancha()}
          onCompartir={() =>
            void compartir(textoResultado({ x: nombreX, o: nombreO, resultado: p.final!.resultado, jugadas: p.jugadas, empieza: p.empieza, victoriasX: p.estado!.victoriasX, victoriasO: p.estado!.victoriasO, eloX: p.final!.registro.eloX, eloO: p.final!.registro.eloO, serieGanador: p.final!.registro.serieGanador }))
          }
          onRepeticion={() => router.push(`/repeticion/${p.final!.registro.partidaId}`)}
          onSalir={salir}
        />
      ) : s.estado === 'en_curso' && s.modo !== 'torneo' ? (
        <BotonDegradado texto="Abandonar la serie" icono="flag-outline" variante="contorno" onPress={() => void abandonar()} cargando={saliendo} />
      ) : s.estado !== 'en_curso' ? (
        <View className="gap-[10px]">
          {s.modo !== 'torneo' ? <BotonDegradado texto="Revancha" icono="repeat" onPress={() => void jugarRevancha()} /> : null}
          {p.ultimaId ? <BotonDegradado texto="Ver la repetición" icono="play-circle-outline" variante="contorno" onPress={() => router.push(`/repeticion/${p.ultimaId}`)} /> : null}
          <BotonDegradado texto="Volver" icono="arrow-back" variante="contorno" onPress={salir} />
        </View>
      ) : null}
    </Pantalla>
  );
}
