/** Una sola clase de cuenta: el jugador que administra sus perfiles, duelos y torneos en este teléfono. */
export type Rol = 'jugador';

export const NOMBRE_ROL: Record<Rol, string> = { jugador: 'Duelista' };

export const esRol = (valor: string): valor is Rol => valor === 'jugador';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
