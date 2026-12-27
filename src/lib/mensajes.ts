/** Teléfonos (opcionales en la cuenta) y textos que se comparten. */

/** Deja solo dígitos y agrega el 591 de Bolivia a los celulares de 8 dígitos. */
export function normalizarTelefono(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length === 8 && /^[67]/.test(digitos)) return `591${digitos}`;
  return digitos;
}

export function validarTelefono(telefono: string): string | null {
  const t = telefono.trim();
  if (!t) return null;
  const digitos = t.replace(/[\s()+-]/g, '');
  if (!/^\d+$/.test(digitos)) return 'Usa solo números, espacios o el signo +';
  if (/^[67]\d{7}$/.test(digitos) || /^591[67]\d{7}$/.test(digitos)) return null;
  return 'Escribe un celular de 8 dígitos (por ejemplo 71234567)';
}
