import { hayErrores, validarRegistro } from '../registro';

const bien = { nombre: 'Carmen Quispe', usuario: 'carmen.q', telefono: '71234567', clave: 'secreta1', repetir: 'secreta1' };

describe('registro de organizador', () => {
  it('un formulario correcto no tiene errores', () => {
    expect(validarRegistro(bien)).toEqual({});
    expect(hayErrores(validarRegistro({ ...bien, telefono: '' }))).toBe(false);
  });
  it('muestra todos los errores a la vez, uno por campo', () => {
    const e = validarRegistro({ nombre: ' ', usuario: 'a b', telefono: '123', clave: '12', repetir: '' });
    expect(Object.keys(e).sort()).toEqual(['clave', 'nombre', 'repetir', 'telefono', 'usuario']);
    expect(e.nombre).toBe('Completa este campo');
    expect(e.repetir).toBe('Completa este campo');
  });
  it('avisa si las contraseñas no coinciden', () => {
    expect(validarRegistro({ ...bien, repetir: 'otra-cosa' })).toEqual({ repetir: 'Las contraseñas no coinciden' });
  });
  it('limita el largo del nombre', () => {
    expect(validarRegistro({ ...bien, nombre: 'x'.repeat(61) }).nombre).toMatch(/60/);
  });
});
