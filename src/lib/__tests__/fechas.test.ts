import { cuando, diasEntre, esFechaValida, fechaCorta, fechaMedia, saludo, sumarDias, sumarMeses } from '../fechas';

describe('fechas', () => {
  it('saludo según la hora', () => {
    expect(saludo(new Date(2026, 0, 5, 8))).toBe('Buenos días');
    expect(saludo(new Date(2026, 0, 5, 15))).toBe('Buenas tardes');
    expect(saludo(new Date(2026, 0, 5, 22))).toBe('Buenas noches');
  });
  it('valida fechas reales', () => {
    expect(esFechaValida('2026-12-31')).toBe(true);
    expect(esFechaValida('2026-02-30')).toBe(false);
    expect(esFechaValida('31/12/2026')).toBe(false);
  });
  it('formatea', () => {
    expect(fechaCorta('2026-12-05')).toBe('05/12/2026');
    expect(fechaMedia('2026-12-05')).toBe('5 dic 2026');
  });
  it('suma días y meses', () => {
    expect(sumarDias('2026-12-28', 7)).toBe('2027-01-04');
    expect(sumarMeses('2026-01-31', 1)).toBe('2026-02-28');
    expect(sumarMeses('2026-11-15', 3)).toBe('2027-02-15');
  });
  it('cuenta días y los describe', () => {
    expect(diasEntre('2026-12-20', '2026-12-22')).toBe(2);
    expect(cuando('2026-12-22', '2026-12-22')).toBe('hoy');
    expect(cuando('2026-12-23', '2026-12-22')).toBe('mañana');
    expect(cuando('2026-12-25', '2026-12-22')).toBe('en 3 días');
    expect(cuando('2026-12-19', '2026-12-22')).toBe('hace 3 días');
  });
});
