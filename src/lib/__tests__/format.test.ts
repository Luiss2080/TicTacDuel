import { ahoraLocal, formatearDuracion, hoyISO, porcentaje } from '../format';

describe('formato', () => {
  it('usa la fecha local, no la de UTC', () => {
    const f = new Date(2026, 11, 26, 23, 50, 7);
    expect(hoyISO(f)).toBe('2026-12-26');
    expect(ahoraLocal(f)).toBe('2026-12-26T23:50:07');
  });

  it('formatea duraciones y porcentajes', () => {
    expect(formatearDuracion(9)).toBe('9 s');
    expect(formatearDuracion(75)).toBe('1 min 15 s');
    expect(formatearDuracion(120)).toBe('2 min');
    expect(porcentaje(2 / 3)).toBe('67 %');
  });
});
