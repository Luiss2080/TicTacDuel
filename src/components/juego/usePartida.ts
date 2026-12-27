import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useSesion } from '../../auth';
import { sincronizarLogros } from '../../db/logros';
import { obtenerSerie, registrarPartida, resultadosDeSerie, type Registrada, type Serie } from '../../db/partidas';
import { jugadaMaquina, pista as calcularPista } from '../../lib/juego/minimax';
import { estadoSerie, quienEmpieza, type EstadoSerie } from '../../lib/juego/serie';
import { casillasLibres, ganador, jugadasDeTexto, jugar, resultado, rival, tableroDesdeJugadas, tableroVacio, type Ficha, type Resultado, type Tablero } from '../../lib/juego/tablero';
import { useEfectos } from '../useEfectos';

export type Final = { resultado: Resultado; linea: readonly number[] | null; registro: Registrada; logros: string[] };

/** Ficha que mueve la máquina en esta serie (null si es un duelo entre personas). */
export const fichaMaquina = (s: Serie | null): Ficha | null => (s?.modo !== 'maquina' ? null : s.jugador_x == null ? 'X' : s.jugador_o == null ? 'O' : null);

/**
 * Estado de una partida de la serie: tablero, turnos, temporizador, jugada de la máquina, registro con
 * ELO al terminar y paso a la siguiente partida. Las jugadas inválidas se ignoran (como en el legacy).
 */
export function usePartida(serieId: number) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const efectos = useEfectos();
  const [serie, setSerie] = useState<Serie | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoSerie | null>(null);
  const [tablero, setTablero] = useState<Tablero>(tableroVacio());
  const [jugadas, setJugadas] = useState<number[]>([]);
  const [empieza, setEmpieza] = useState<Ficha>('X');
  const [final, setFinal] = useState<Final | null>(null);
  const [restante, setRestante] = useState<number | null>(null);
  const [pista, setPista] = useState<number | null>(null);
  const [ultimaId, setUltimaId] = useState<number | null>(null);
  const inicio = useRef(0);
  const guardando = useRef(false);

  const cargar = useCallback(async () => {
    if (!usuario) return;
    try {
      const s = await obtenerSerie(db, usuario.id, serieId);
      if (!s) {
        setError('Esa serie ya no existe');
        return;
      }
      const resultados = await resultadosDeSerie(db, serieId);
      setSerie(s);
      setEstado(estadoSerie(resultados, s.mejor_de, s.modo === 'torneo'));
      setEmpieza(quienEmpieza(resultados.length));
      // Si la serie ya terminó se muestra el tablero final de su última partida.
      const ultima = s.estado === 'en_curso' ? null : await db.getFirstAsync<{ id: number; jugadas: string; empieza: Ficha }>('SELECT id, jugadas, empieza FROM partidas WHERE serie_id = ? ORDER BY id DESC LIMIT 1', serieId);
      const previas = jugadasDeTexto(ultima?.jugadas);
      setUltimaId(ultima?.id ?? null);
      if (ultima) setEmpieza(ultima.empieza);
      setTablero(ultima ? tableroDesdeJugadas(previas, ultima.empieza) : tableroVacio());
      setJugadas(previas);
      setFinal(null);
      setPista(null);
      setRestante(s.temporizador || null);
      inicio.current = Date.now();
      guardando.current = false;
    } catch (e) {
      console.error(e);
      setError('No se pudo abrir la partida');
    }
  }, [db, serieId, usuario]);

  useEffect(() => {
    // La carga es asíncrona: los setState ocurren después de leer la base, no dentro del efecto.
    const t = setTimeout(() => void cargar(), 0);
    return () => clearTimeout(t);
  }, [cargar]);

  const terminadaSerie = !!estado?.ganador || serie?.estado !== 'en_curso';
  const fin = resultado(tablero);
  const turno: Ficha | null = fin || !serie || terminadaSerie ? null : jugadas.length % 2 === 0 ? empieza : rival(empieza);
  const maquina = fichaMaquina(serie);
  const turnoMaquina = turno != null && turno === maquina;

  const terminar = useCallback(
    async (t: Tablero, lista: number[]) => {
      if (!usuario || !serie || guardando.current) return;
      guardando.current = true;
      const r = resultado(t)!;
      const linea = ganador(t)?.linea ?? null;
      try {
        const registro = await registrarPartida(db, usuario.id, serie.id, { jugadas: lista, empieza, resultado: r, linea, duracion: (Date.now() - inicio.current) / 1000 });
        const logros = await sincronizarLogros(db, usuario.id);
        const perdioHumano = r !== 'empate' && maquina != null && r === maquina;
        efectos(r === 'empate' ? 'empate' : perdioHumano ? 'derrota' : 'victoria', r === 'empate' ? 'aviso' : perdioHumano ? 'error' : 'exito');
        if (logros.length) setTimeout(() => efectos('logro'), 900);
        setFinal({ resultado: r, linea, registro, logros });
        setEstado(estadoSerie([...(await resultadosDeSerie(db, serie.id))], serie.mejor_de, serie.modo === 'torneo'));
      } catch (e) {
        console.error(e);
        guardando.current = false;
        setError(e instanceof Error ? e.message : 'No se pudo guardar la partida');
      }
    },
    [db, efectos, empieza, maquina, serie, usuario],
  );

  const colocar = useCallback(
    (i: number) => {
      if (!turno) return;
      const nuevo = jugar(tablero, i, turno);
      if (nuevo === tablero) return;
      const lista = [...jugadas, i];
      efectos(turno === 'X' ? 'fichaX' : 'fichaO', 'toque');
      setTablero(nuevo);
      setJugadas(lista);
      setPista(null);
      setRestante(serie?.temporizador || null);
      if (resultado(nuevo)) void terminar(nuevo, lista);
    },
    [efectos, jugadas, serie?.temporizador, tablero, terminar, turno],
  );

  /** Jugada humana (se ignora si le toca a la máquina). */
  const tocar = useCallback((i: number) => !turnoMaquina && colocar(i), [colocar, turnoMaquina]);

  // La máquina piensa un momento y juega.
  useEffect(() => {
    if (!turnoMaquina || !serie?.dificultad || !maquina) return;
    const dificultad = serie.dificultad;
    const id = setTimeout(() => colocar(jugadaMaquina(tablero, maquina, dificultad)), 520);
    return () => clearTimeout(id);
  }, [colocar, maquina, serie?.dificultad, tablero, turnoMaquina]);

  // Temporizador del turno humano: al agotarse se juega una casilla libre al azar.
  useEffect(() => {
    if (!serie?.temporizador || !turno || turnoMaquina || restante == null) return;
    if (restante <= 0) {
      const libres = casillasLibres(tablero);
      const t = setTimeout(() => {
        efectos('tiempo', 'aviso');
        colocar(libres[Math.floor(Math.random() * libres.length)]);
      }, 0);
      return () => clearTimeout(t);
    }
    const id = setTimeout(() => setRestante((r) => (r == null ? r : r - 1)), 1000);
    return () => clearTimeout(id);
  }, [colocar, efectos, restante, serie?.temporizador, tablero, turno, turnoMaquina]);

  const pedirPista = useCallback(() => {
    if (turno && !turnoMaquina) setPista(calcularPista(tablero, turno));
  }, [tablero, turno, turnoMaquina]);

  return { serie, estado, terminadaSerie, ultimaId, lineaFinal: ganador(tablero)?.linea ?? null, tablero, jugadas, empieza, turno, turnoMaquina, maquina, final, restante, pista, error, tocar, pedirPista, siguiente: cargar };
}
