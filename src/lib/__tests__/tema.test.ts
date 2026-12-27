import { aFilas, leerPreferencias, PREFERENCIAS_INICIALES, temaEfectivo } from '../preferencias';

describe('tema claro, oscuro o del sistema', () => {
  it('por defecto sigue al sistema', () => {
    expect(PREFERENCIAS_INICIALES.tema).toBe('sistema');
    expect(leerPreferencias([]).tema).toBe('sistema');
  });
  it('se guarda y se vuelve a leer igual', () => {
    expect(leerPreferencias(aFilas({ tema: 'oscuro' })).tema).toBe('oscuro');
    expect(leerPreferencias(aFilas({ tema: 'claro' })).tema).toBe('claro');
  });
  it('un valor dañado vuelve a «sistema»', () => {
    expect(leerPreferencias([{ clave: 'tema', valor: 'azul' }]).tema).toBe('sistema');
  });
  it('«Sistema» usa el modo del teléfono; sin dato, claro', () => {
    expect(temaEfectivo('sistema', 'dark')).toBe('oscuro');
    expect(temaEfectivo('sistema', 'light')).toBe('claro');
    expect(temaEfectivo('sistema', null)).toBe('claro');
    expect(temaEfectivo('oscuro', 'light')).toBe('oscuro');
    expect(temaEfectivo('claro', 'dark')).toBe('claro');
  });
});
