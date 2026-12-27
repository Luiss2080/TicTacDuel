import { jugadaMaquina, jugadaQueCierra, mejoresJugadas, minimax } from '../juego/minimax';
import {
  deserializar,
  esEmpate,
  ganador,
  jugadaValida,
  jugadasDeTexto,
  jugar,
  resultado,
  serializar,
  tableroDesdeJugadas,
  tableroVacio,
  turnoDe,
  type Ficha,
  type Tablero,
} from '../juego/tablero';

const t = (s: string): Tablero => deserializar(s);

describe('tablero', () => {
  it('detecta las 8 líneas ganadoras', () => {
    const lineas = ['XXX------', '---XXX---', '------XXX', 'X--X--X--', '-X--X--X-', '--X--X--X', 'X---X---X', '--X-X-X--'];
    for (const l of lineas) expect(ganador(t(l))?.ficha).toBe('X');
    expect(ganador(t('OOO------'))?.linea).toEqual([0, 1, 2]);
  });

  it('empate solo con tablero lleno y sin ganador', () => {
    expect(esEmpate(t('XOXXOOOXX'))).toBe(true);
    expect(esEmpate(t('XOXXOO-XX'))).toBe(false);
    // Ganar en la novena casilla es victoria, no empate (regla del legacy).
    const lleno = t('XOXOXOOXX');
    expect(ganador(lleno)?.ficha).toBe('X');
    expect(esEmpate(lleno)).toBe(false);
    expect(resultado(lleno)).toBe('X');
  });

  it('rechaza casillas ocupadas, fuera de rango y jugadas tras terminar', () => {
    const b = jugar(tableroVacio(), 4, 'X');
    expect(jugadaValida(b, 4)).toBe(false);
    expect(jugadaValida(b, 9)).toBe(false);
    expect(jugadaValida(b, -1)).toBe(false);
    expect(jugar(b, 4, 'O')).toBe(b);
    expect(jugadaValida(t('XXX------'), 5)).toBe(false);
  });

  it('serializa como el legacy y reconstruye desde las jugadas', () => {
    const b = tableroDesdeJugadas([4, 0, 8], 'X');
    expect(serializar(b)).toBe('O---X---X');
    expect(serializar(deserializar('basura'))).toBe('---------');
    expect(tableroDesdeJugadas([4, 4, 1], 'O')[1]).toBeNull();
    expect(turnoDe(0)).toBe('X');
    expect(turnoDe(1)).toBe('O');
    expect(turnoDe(1, 'O')).toBe('X');
    expect(jugadasDeTexto('4,0,x,12,8')).toEqual([4, 0, 8]);
  });
});

/** Juega una partida completa entre dos estrategias. */
function partida(jx: (b: Tablero, f: Ficha) => number, jo: (b: Tablero, f: Ficha) => number) {
  let b: Tablero = tableroVacio();
  let turno: Ficha = 'X';
  while (!resultado(b)) {
    b = jugar(b, (turno === 'X' ? jx : jo)(b, turno), turno);
    turno = turno === 'X' ? 'O' : 'X';
  }
  return resultado(b);
}

/** Generador pseudoaleatorio con semilla (pruebas repetibles). */
function semilla(s: number) {
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe('minimax', () => {
  it('gana cuando tiene la jugada y bloquea cuando debe', () => {
    expect(mejoresJugadas(t('XX-OO----'), 'X')).toEqual([2]);
    expect(mejoresJugadas(t('XX--O----'), 'O')).toEqual([2]);
    expect(jugadaQueCierra(t('O-O------'), 'O')).toBe(1);
    expect(minimax(tableroVacio(), 'X', 'X')).toBe(0);
  });

  it('Imposible nunca pierde contra ninguna estrategia al azar', () => {
    for (let i = 0; i < 40; i++) {
      const azar = semilla(i + 1);
      const r1 = partida((b, f) => jugadaMaquina(b, f, 'imposible', azar), (b, f) => jugadaMaquina(b, f, 'facil', azar));
      const r2 = partida((b, f) => jugadaMaquina(b, f, 'facil', azar), (b, f) => jugadaMaquina(b, f, 'imposible', azar));
      expect(r1).not.toBe('O');
      expect(r2).not.toBe('X');
    }
  });

  it('Imposible contra Imposible siempre empata', () => {
    const azar = semilla(7);
    expect(partida((b, f) => jugadaMaquina(b, f, 'imposible', azar), (b, f) => jugadaMaquina(b, f, 'imposible', azar))).toBe('empate');
  });

  it('Media siempre gana o bloquea a un toque', () => {
    expect(jugadaMaquina(t('OO-XX----'), 'O', 'media', () => 0.99)).toBe(2);
    expect(jugadaMaquina(t('XX--O----'), 'O', 'media', () => 0.99)).toBe(2);
  });

  it('siempre devuelve una casilla libre, o −1 si ya terminó', () => {
    const b = t('XOX-O-OX-');
    for (const d of ['facil', 'media', 'imposible'] as const) expect(b[jugadaMaquina(b, 'X', d, semilla(3))]).toBeNull();
    expect(jugadaMaquina(t('XXXOO----'), 'O', 'imposible')).toBe(-1);
  });
});
