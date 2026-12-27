/**
 * Avatar del perfil: un ícono y un color elegidos por la persona, o una foto de la galería.
 * La foto se guarda dentro de la base del teléfono (jpg en base64): no viaja a ningún servidor.
 */

export const ICONOS_AVATAR = ['person', 'happy', 'flower', 'star', 'heart', 'leaf', 'sunny', 'storefront', 'football', 'musical-notes', 'paw', 'diamond'] as const;
export const COLORES_AVATAR = ['#6d28d9', '#4c1d95', '#7c3aed', '#ea580c', '#d97706', '#16a34a', '#0d9488', '#2563eb', '#2e1065'] as const;

export type IconoAvatar = (typeof ICONOS_AVATAR)[number];
export type Avatar = { icono: IconoAvatar; color: string };

/** «icono:#color» → avatar; null si no hay o no es válido (se muestran las iniciales). */
export function leerAvatar(valor: string | null | undefined): Avatar | null {
  if (!valor) return null;
  const [icono, color] = valor.split(':');
  if (!(ICONOS_AVATAR as readonly string[]).includes(icono)) return null;
  if (!(COLORES_AVATAR as readonly string[]).includes(color)) return null;
  return { icono: icono as IconoAvatar, color };
}

export const guardarAvatarTexto = (a: Avatar) => `${a.icono}:${a.color}`;

/** Prefijo del valor guardado cuando el avatar es una foto. */
export const PREFIJO_FOTO = 'foto:';
/** Tope del texto de la foto (unos 1,1 MB de imagen): más grande no se guarda. */
export const MAX_FOTO = 1_500_000;

const DATA_URI = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

/** «foto:data:image/…» → la dirección de la imagen; null si no es una foto válida. */
export function leerFoto(valor: string | null | undefined): string | null {
  if (!valor?.startsWith(PREFIJO_FOTO)) return null;
  const uri = valor.slice(PREFIJO_FOTO.length);
  return uri.length <= MAX_FOTO && DATA_URI.test(uri) ? uri : null;
}

/** Arma el valor a guardar a partir de lo que devuelve el selector de imágenes. */
export function fotoDesdeSelector(a: { base64?: string | null; mimeType?: string | null; uri: string }): string | null {
  const uri = a.base64 ? `data:${a.mimeType && a.mimeType.startsWith('image/') ? a.mimeType : 'image/jpeg'};base64,${a.base64}` : a.uri;
  return leerFoto(PREFIJO_FOTO + uri) ? PREFIJO_FOTO + uri : null;
}
