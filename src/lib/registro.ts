import { validarTelefono } from './mensajes';
import { validarClave, validarUsuario } from './roles';

export type CampoRegistro = 'nombre' | 'usuario' | 'telefono' | 'clave' | 'repetir';
export type ErroresRegistro = Partial<Record<CampoRegistro, string>>;

/** Revisa todo el formulario de una vez: devuelve un error por cada campo mal llenado (vacío si está bien). */
export function validarRegistro(d: { nombre: string; usuario: string; telefono: string; clave: string; repetir: string }): ErroresRegistro {
  const e: ErroresRegistro = {};
  if (!d.nombre.trim()) e.nombre = 'Completa este campo';
  else if (d.nombre.trim().length > 60) e.nombre = 'Usa como máximo 60 caracteres';
  const usuario = validarUsuario(d.usuario);
  if (usuario) e.usuario = usuario;
  const telefono = validarTelefono(d.telefono);
  if (telefono) e.telefono = telefono;
  const clave = validarClave(d.clave);
  if (clave) e.clave = clave;
  if (!d.repetir) e.repetir = 'Completa este campo';
  else if (d.clave && d.repetir !== d.clave) e.repetir = 'Las contraseñas no coinciden';
  return e;
}

export const hayErrores = (e: object) => Object.keys(e).length > 0;
