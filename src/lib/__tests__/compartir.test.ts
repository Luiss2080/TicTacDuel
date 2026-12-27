import { tableroEnTexto, textoResultado } from '../compartir';

describe('compartir resultado', () => {
  it('dibuja el tablero en texto', () => {
    expect(tableroEnTexto([4, 0, 8], 'X')).toBe('O · ·\n· X ·\n· · X');
  });
  it('arma el mensaje con serie y ELO', () => {
    const t = textoResultado({ x: 'Valeria', o: 'Tomás', resultado: 'X', jugadas: [0, 3, 1, 4, 2], empieza: 'X', victoriasX: 2, victoriasO: 1, eloX: [1000, 1016], eloO: [1000, 984], serieGanador: 'X' });
    expect(t).toContain('Ganó Valeria (X)');
    expect(t).toContain('Serie 2 a 1');
    expect(t).toContain('Valeria se lleva la serie.');
    expect(t).toContain('Tomás: 984 (−16)');
  });
});
