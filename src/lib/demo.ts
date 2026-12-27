/** Cuentas y perfiles de demostración (solo en desarrollo). Nombres comunes, sin personas reales. */
import type { Dificultad } from './juego/minimax';

export const CLAVE_DEMO = 'duelo123';

export type CuentaDemoDatos = { usuario: string; clave: string; nombre: string; rol: 'jugador'; telefono: string | null; etiqueta: string; detalle: string; icono: 'trophy' | 'flash' | 'sparkles' };

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'valeria', clave: CLAVE_DEMO, nombre: 'Valeria Rojas', rol: 'jugador', telefono: '71520011', etiqueta: 'Valeria', detalle: 'Con torneos', icono: 'trophy' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Flores', rol: 'jugador', telefono: null, etiqueta: 'Diego', detalle: 'Retador', icono: 'flash' },
  { usuario: 'nuevo', clave: CLAVE_DEMO, nombre: 'Andrés Vargas', rol: 'jugador', telefono: null, etiqueta: 'Andrés', detalle: 'Sin partidas', icono: 'sparkles' },
];

/** Perfiles extra de Valeria: nombre, ícono, color y qué tan bien juega en la simulación. */
export const PERFILES_DEMO: { nombre: string; icono: string; color: string; nivel: Dificultad }[] = [
  { nombre: 'Tomás', icono: 'rocket', color: '#EA580C', nivel: 'media' },
  { nombre: 'Camila', icono: 'flower', color: '#DB2777', nivel: 'imposible' },
  { nombre: 'Bruno', icono: 'football', color: '#16A34A', nivel: 'facil' },
  { nombre: 'Sofía', icono: 'musical-notes', color: '#0EA5E9', nivel: 'media' },
  { nombre: 'Mateo', icono: 'paw', color: '#D97706', nivel: 'facil' },
  { nombre: 'Lucía', icono: 'diamond', color: '#7C3AED', nivel: 'media' },
  { nombre: 'Joaquín', icono: 'planet', color: '#0D9488', nivel: 'facil' },
];

/** Generador pseudoaleatorio con semilla: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
