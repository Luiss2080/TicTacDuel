/** Temas de fichas y de tablero. Se desbloquean con logros (no hay compras). */
export type EstiloFichas = 'clasica' | 'redondeada' | 'geometrica' | 'estrellas' | 'neon';
export type EstiloTablero = 'claro' | 'pizarra' | 'medianoche' | 'neon' | 'dorado';

export type TemaFichas = { clave: EstiloFichas; nombre: string; detalle: string; logro: string | null };
export type TemaTablero = {
  clave: EstiloTablero;
  nombre: string;
  logro: string | null;
  fondo: string;
  casilla: string;
  linea: string;
  colorX: string;
  colorO: string;
  ganadora: string;
};

export const TEMAS_FICHAS: TemaFichas[] = [
  { clave: 'clasica', nombre: 'Clásicas', detalle: 'Cruz y aro de siempre', logro: null },
  { clave: 'redondeada', nombre: 'Redondeadas', detalle: 'Trazos gruesos y suaves', logro: 'diez_partidas' },
  { clave: 'geometrica', nombre: 'Geométricas', detalle: 'Rombo contra triángulo', logro: 'vence_media' },
  { clave: 'estrellas', nombre: 'Estrella y luna', detalle: 'Para duelos nocturnos', logro: 'serie_ganada' },
  { clave: 'neon', nombre: 'Neón', detalle: 'Con brillo de arcade', logro: 'racha3' },
];

export const TEMAS_TABLERO: TemaTablero[] = [
  { clave: 'claro', nombre: 'Claro', logro: null, fondo: '#EDE9FE', casilla: '#FFFFFF', linea: '#DDD6FE', colorX: '#F97316', colorO: '#0EA5E9', ganadora: '#FDE68A' },
  { clave: 'pizarra', nombre: 'Pizarra', logro: 'primera_partida', fondo: '#1E3A2F', casilla: '#24493A', linea: '#3F6B57', colorX: '#FDE68A', colorO: '#F1F5F9', ganadora: '#4D7C0F' },
  { clave: 'medianoche', nombre: 'Medianoche', logro: 'empata_imposible', fondo: '#1E1B4B', casilla: '#312E81', linea: '#4338CA', colorX: '#F472B6', colorO: '#67E8F9', ganadora: '#6D28D9' },
  { clave: 'neon', nombre: 'Neón', logro: 'cincuenta_partidas', fondo: '#09090B', casilla: '#18181B', linea: '#3F3F46', colorX: '#F0ABFC', colorO: '#5EEAD4', ganadora: '#4C1D95' },
  { clave: 'dorado', nombre: 'Dorado', logro: 'torneo', fondo: '#78350F', casilla: '#FEF3C7', linea: '#F59E0B', colorX: '#B45309', colorO: '#7C2D12', ganadora: '#FCD34D' },
];

export const temaTablero = (c: string | null | undefined) => TEMAS_TABLERO.find((t) => t.clave === c) ?? TEMAS_TABLERO[0];
export const temaFichas = (c: string | null | undefined) => TEMAS_FICHAS.find((t) => t.clave === c) ?? TEMAS_FICHAS[0];

/** Un tema está disponible si no pide logro o si ese logro ya se desbloqueó. */
export const disponible = (t: { logro: string | null }, logros: readonly string[]) => t.logro == null || logros.includes(t.logro);
