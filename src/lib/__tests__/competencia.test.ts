import { caraACara, medallasDe } from '../juego/medallas';
import { actualizarPareja, categoria, esperado, nuevoElo, textoCambio } from '../juego/elo';
import { avanceLogro, LOGROS, logrosNuevos, RESUMEN_VACIO } from '../juego/logros';
import { estadoSerie, etiquetaPartida, quienEmpieza, victoriasNecesarias } from '../juego/serie';
import { disponible, TEMAS_TABLERO } from '../juego/temas';
import { avance, campeon, generarLlave, nombreRonda, proximoCruce, registrarGanador } from '../juego/torneo';

describe('ELO', () => {
  it('a igual puntaje la expectativa es 50 % y el cambio es ±16', () => {
    expect(esperado(1000, 1000)).toBeCloseTo(0.5);
    expect(actualizarPareja(1000, 1000, 1)).toEqual({ a: 1016, b: 984 });
    expect(actualizarPareja(1000, 1000, 0.5)).toEqual({ a: 1000, b: 1000 });
  });

  it('ganarle a alguien más fuerte da más puntos y la suma se conserva', () => {
    const debil = nuevoElo(900, 1300, 1) - 900;
    const fuerte = nuevoElo(1300, 900, 1) - 1300;
    expect(debil).toBeGreaterThan(fuerte);
    const r = actualizarPareja(1200, 1100, 0);
    expect(r.a + r.b).toBe(2300);
  });

  it('nunca baja de 100 y nombra la categoría', () => {
    expect(nuevoElo(100, 100, 0)).toBe(100);
    expect(categoria(990).nombre).toBe('Bronce');
    expect(categoria(1310).nombre).toBe('Diamante');
    expect(textoCambio(1000, 1016)).toBe('+16');
  });
});

describe('series', () => {
  it('mejor de 3 se gana con 2 y los empates no suman', () => {
    expect(victoriasNecesarias(3)).toBe(2);
    expect(estadoSerie(['X', 'empate', 'O'], 3).ganador).toBeNull();
    expect(estadoSerie(['X', 'empate', 'X'], 3).ganador).toBe('X');
    expect(estadoSerie(['O', 'X', 'empate', 'O'], 5).ganador).toBeNull();
    expect(estadoSerie(['O', 'X', 'empate', 'O', 'O'], 5).ganador).toBe('O');
  });

  it('una serie de empates termina igualada salvo con muerte súbita', () => {
    const empates = Array(7).fill('empate');
    expect(estadoSerie(empates, 3).ganador).toBe('empate');
    expect(estadoSerie(empates, 3, true).ganador).toBeNull();
    expect(estadoSerie(['X', ...Array(6).fill('empate')], 3).ganador).toBe('X');
  });

  it('alterna quién empieza y nombra la partida', () => {
    expect([0, 1, 2].map((i) => quienEmpieza(i))).toEqual(['X', 'O', 'X']);
    expect(etiquetaPartida(2, 3)).toBe('Partida 2 de 3');
    expect(etiquetaPartida(4, 3)).toBe('Desempate 1');
  });
});

describe('torneo', () => {
  const ocho = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({ id, elo: 1000 + id * 10 }));

  it('siembra por ELO: el mejor contra el peor en la primera ronda', () => {
    const llave = generarLlave(ocho, true);
    expect(llave).toHaveLength(7);
    expect(llave[0]).toMatchObject({ ronda: 1, a: 8, b: 1 });
    expect(nombreRonda(1, 8)).toBe('Cuartos de final');
    expect(nombreRonda(2, 4)).toBe('Final');
  });

  it('el ganador avanza hasta coronar al campeón', () => {
    let llave = generarLlave(ocho.slice(0, 4), false, () => 0.3);
    let cruce = proximoCruce(llave);
    while (cruce) {
      llave = registrarGanador(llave, cruce.ronda, cruce.posicion, cruce.a!);
      cruce = proximoCruce(llave);
    }
    expect(campeon(llave)).not.toBeNull();
    expect(avance(llave)).toEqual({ jugados: 3, total: 3 });
  });

  it('valida tamaño, repetidos y ganadores ajenos', () => {
    expect(() => generarLlave(ocho.slice(0, 5), true)).toThrow();
    expect(() => generarLlave([ocho[0], ocho[0], ocho[1], ocho[2]], true)).toThrow();
    const llave = generarLlave(ocho.slice(0, 4), true);
    expect(() => registrarGanador(llave, 1, 0, 99)).toThrow();
  });
});

describe('logros y temas', () => {
  it('desbloquea solo lo nuevo y mide el avance', () => {
    const r = { ...RESUMEN_VACIO, partidas: 12, victoriasMaquina: { facil: 1, media: 0, imposible: 0 } };
    expect(logrosNuevos(r, ['primera_partida'])).toEqual(['diez_partidas', 'vence_facil']);
    const cincuenta = LOGROS.find((l) => l.clave === 'cincuenta_partidas')!;
    expect(avanceLogro(cincuenta, r)).toBeCloseTo(0.24);
  });

  it('los temas con logro quedan bloqueados hasta conseguirlo', () => {
    const pizarra = TEMAS_TABLERO.find((t) => t.clave === 'pizarra')!;
    expect(disponible(TEMAS_TABLERO[0], [])).toBe(true);
    expect(disponible(pizarra, [])).toBe(false);
    expect(disponible(pizarra, ['primera_partida'])).toBe(true);
  });
});

describe('medallas y cara a cara', () => {
  const base = { serie_id: null, dificultad: null, empieza: 'X' as const, jugadas: '0,3,1,4,2', linea: '0,1,2', duracion_seg: 10, temporizador: 0, elo_x_antes: null, elo_x_despues: null, elo_o_antes: null, elo_o_despues: null, creado_en: '2026-12-20T10:00:00' };
  const partidas = [1, 2, 3].map((id) => ({ ...base, id, modo: 'duelo' as const, jugador_x: 1, jugador_o: 2, resultado: 'X' as const }));
  it('una racha de 3 da la medalla «En llamas» y el campeón suma la suya', () => {
    const m = medallasDe({ id: 1, elo: 1100 }, partidas, 1).map((x) => x.clave);
    expect(m).toEqual(expect.arrayContaining(['categoria', 'campeon', 'racha']));
    expect(medallasDe({ id: 2, elo: 950 }, partidas, 0).map((x) => x.clave)).toEqual(['categoria']);
  });
  it('cuenta el balance contra cada rival', () => {
    expect(caraACara(2, partidas)).toEqual([{ rivalId: 1, victorias: 0, derrotas: 3, empates: 0, total: 3 }]);
  });
});
