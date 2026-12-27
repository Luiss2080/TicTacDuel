/**
 * Paletas clara y oscura de TicTacDuel. Las usa tailwind.config.js (colores `noche-*` para las
 * variantes `dark:`) y la app (usePaleta) para los colores que van por `style` o en íconos.
 */
const claro = {
  fondo: '#F1F4F7',
  superficie: '#FFFFFF',
  suave: '#F5F3FF',
  linea: '#E2E8F0',
  tinta: '#0F172A',
  gris: '#64748B',
  marca: '#6D28D9',
  borde: '#DDD6FE',
};

/** Vino casi negro: el texto claro sobre la superficie supera 12:1 de contraste y el gris 6:1. */
const oscuro = {
  fondo: '#0F0B1E',
  superficie: '#1A1530',
  suave: '#251E42',
  linea: '#342B57',
  tinta: '#F1EEFF',
  gris: '#B4ABD6',
  marca: '#C4B5FD',
  borde: '#4C3A7A',
};

module.exports = { claro, oscuro };
