import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { useSesion } from '../src/auth';
import { SelectorJugador } from '../src/components/juego/SelectorJugador';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { listarJugadores } from '../src/db/jugadores';
import { crearSerie } from '../src/db/partidas';
import { DIFICULTADES, type Dificultad } from '../src/lib/juego/minimax';
import { OPCIONES_MEJOR_DE, type MejorDe } from '../src/lib/juego/serie';
import { OPCIONES_TEMPORIZADOR, type Segundos } from '../src/lib/preferencias';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';

type ModoJuego = 'duelo' | 'maquina';

const ICONO_DIFICULTAD = { facil: 'happy', media: 'flash', imposible: 'flame' } as const;

/** Armar la partida: duelo entre dos perfiles o contra la máquina, cuántas partidas y temporizador. */
export default function Jugar() {
  const params = useLocalSearchParams<{ modo?: string }>();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const { avisar } = useDialogos();
  const db = useSQLiteContext();
  const [modo, setModo] = useState<ModoJuego>(params.modo === 'maquina' ? 'maquina' : 'duelo');
  const [ficha, setFicha] = useState<'X' | 'O'>('X');
  const [dificultad, setDificultad] = useState<Dificultad>('media');
  const [mejorDe, setMejorDe] = useState<MejorDe>(1);
  const [tiempo, setTiempo] = useState<Segundos>(prefs.temporizador);
  const [error, setError] = useState<string | undefined>();
  const [creando, setCreando] = useState(false);
  const { datos: jugadores } = useCarga(() => listarJugadores(db, usuario?.id ?? 0));

  // Si llegas con otro modo en la ruta (desde Inicio), se cambia sin efecto.
  const [modoRuta, setModoRuta] = useState(params.modo);
  if (params.modo !== modoRuta) {
    setModoRuta(params.modo);
    if (params.modo === 'maquina' || params.modo === 'duelo') setModo(params.modo);
  }

  // Propuesta inicial: tú contra el siguiente perfil.
  const [x, setX] = useState<number | null>(null);
  const [o, setO] = useState<number | null>(null);
  if (jugadores?.length && x == null && o == null) {
    setX(jugadores[0].id);
    setO(jugadores[1]?.id ?? null);
  }

  async function empezar() {
    if (!usuario) return;
    if (modo === 'duelo' && (x == null || o == null)) return setError('Elige a los dos jugadores');
    if (modo === 'maquina' && x == null) return setError('Elige tu perfil');
    setError(undefined);
    setCreando(true);
    try {
      const id =
        modo === 'duelo'
          ? await crearSerie(db, usuario.id, { modo, mejorDe, x, o, temporizador: tiempo })
          : await crearSerie(db, usuario.id, { modo, mejorDe, x: ficha === 'X' ? x : null, o: ficha === 'O' ? x : null, dificultad, temporizador: tiempo });
      router.push(`/partida?serie=${id}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo empezar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setCreando(false);
    }
  }

  return (
    <Pantalla
      barra="jugar"
      encabezado={<EncabezadoApp titulo="Jugar" subtitulo={modo === 'duelo' ? 'Duelo en el mismo teléfono' : 'Tú contra la máquina'} />}
    >
      <Aparece>
        <Hoja className="gap-[16px]">
          <Chips<ModoJuego> etiqueta="Modo" valor={modo} onCambiar={setModo} opciones={[{ valor: 'duelo', texto: 'Duelo', icono: 'people' }, { valor: 'maquina', texto: 'Máquina', icono: 'hardware-chip' }]} />
          {!jugadores ? (
            <Cargando filas={2} />
          ) : modo === 'duelo' ? (
            <>
              <SelectorJugador etiqueta="Juega con X" jugadores={jugadores} valor={x} onCambiar={setX} ocupado={o} />
              <Pulsa onPress={() => { setX(o); setO(x); }} accessibilityLabel="Intercambiar lados" className="self-center flex-row items-center gap-[6px] px-[14px] min-h-[40px] rounded-pildora bg-crema dark:bg-noche-suave">
                <Ionicons name="swap-vertical" size={18} color={colores.secundario} />
                <Text className="text-[13.5px] font-extra text-marca dark:text-noche-marca">Intercambiar lados</Text>
              </Pulsa>
              <SelectorJugador etiqueta="Juega con O" jugadores={jugadores} valor={o} onCambiar={setO} ocupado={x} error={error} />
            </>
          ) : (
            <>
              <SelectorJugador etiqueta="Tu perfil" jugadores={jugadores} valor={x} onCambiar={setX} error={error} />
              <Chips<'X' | 'O'> etiqueta="Tu ficha" valor={ficha} onCambiar={setFicha} opciones={[{ valor: 'X', texto: 'Juego con X' }, { valor: 'O', texto: 'Juego con O' }]} />
            </>
          )}
        </Hoja>
      </Aparece>

      {modo === 'maquina' ? (
        <Aparece indice={1} className="gap-[12px]">
          <TituloSeccion titulo="Dificultad" subtitulo="La máquina tiene un ELO fijo en cada nivel" />
          <Rejilla maximo={3} gap={10}>
            {DIFICULTADES.map((d) => {
              const elegida = d.valor === dificultad;
              return (
                <Pulsa key={d.valor} onPress={() => setDificultad(d.valor)} accessibilityRole="radio" accessibilityState={{ selected: elegida }} accessibilityLabel={`${d.texto}: ${d.detalle}`} className={`rounded-[20px] p-[14px] gap-[6px] border-[2px] ${elegida ? 'border-marca bg-crema dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}>
                  <Ionicons name={ICONO_DIFICULTAD[d.valor]} size={26} color={elegida ? colores.secundario : colores.textoSuave} />
                  <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta">{d.texto}</Text>
                  <Text className="text-[12.5px] text-gris dark:text-noche-gris">{d.detalle}</Text>
                  <Text className="text-[12px] font-extra text-marca dark:text-noche-marca">{d.elo} ELO</Text>
                </Pulsa>
              );
            })}
          </Rejilla>
        </Aparece>
      ) : null}

      <Aparece indice={2} className="gap-[12px]">
        <TituloSeccion titulo="Reglas de la serie" />
        <Hoja className="gap-[14px]">
          <Chips<MejorDe> etiqueta="Partidas" valor={mejorDe} onCambiar={setMejorDe} opciones={OPCIONES_MEJOR_DE} />
          <Chips<Segundos> etiqueta="Tiempo por turno" valor={tiempo} onCambiar={setTiempo} opciones={OPCIONES_TEMPORIZADOR} />
          <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">Con temporizador, si se acaba el tiempo la ficha cae en una casilla al azar. Quien empieza se alterna en cada partida.</Text>
          <BotonDegradado texto="Empezar" icono="play" onPress={() => void empezar()} cargando={creando} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
