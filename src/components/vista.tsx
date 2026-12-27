import { createContext, useContext } from 'react';

import { claro, oscuro, type Paleta } from '../ui/paletas';

/**
 * Ajustes de presentación que elige la persona en Preferencias: tamaño de letra, reducir el movimiento
 * y tema. Lo usan Texto (escala las letras), useReducirMovimiento (apaga animaciones) y usePaleta.
 */
export type Vista = { escala: number; reducirMovimiento: boolean; oscuro: boolean };

export const VistaContexto = createContext<Vista>({ escala: 1, reducirMovimiento: false, oscuro: false });

export const useVista = () => useContext(VistaContexto);

/** Colores del tema actual para lo que no va por className: íconos, bordes animados, SVG. */
export function usePaleta(): Paleta & { oscuro: boolean } {
  const { oscuro: esOscuro } = useVista();
  return { ...(esOscuro ? oscuro : claro), oscuro: esOscuro };
}
